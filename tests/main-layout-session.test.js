import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { compileScript, parse } from '@vue/compiler-sfc'
import { createRenderer, nextTick, reactive } from 'vue'
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { hasCompletedGettingStarted } from '../src/utils/getting-started.js'

function deferred() {
  let resolve
  const promise = new Promise((done) => {
    resolve = done
  })
  return { promise, resolve }
}

async function settle() {
  for (let i = 0; i < 5; i++) await nextTick()
}

function mountLayout(
  getSession,
  loadCurrentProfile,
  getUser = async () => ({ data: { user: { id: 'user-1' } }, error: null }),
) {
  const user = { user_id: 'user-1', email: 'user@example.test' }
  const users = reactive({
    currentUser: user,
    isOffline: false,
    offlineAttempts: 0,
    async clearCurrentUser() {
      this.currentUser = null
    },
  })
  const profiles = reactive({
    currentProfile: null,
    error: null,
    isOffline: false,
    loadCurrentProfile,
  })
  const route = reactive({ path: '/', fullPath: '/', matched: [] })
  const router = { push: async () => {} }
  const source = readFileSync(new URL('../src/layouts/MainLayout.vue', import.meta.url), 'utf8')
  const script = compileScript(parse(source).descriptor, { id: 'layout-test' })
    .content.replace(/^import .*\n/gm, '')
    .replace('export default', 'return')
    .replaceAll('import.meta.env', '({})')
  const bindings = {
    computed,
    onBeforeUnmount,
    onMounted,
    ref,
    watch,
    useQuasar: () => ({}),
    useRoute: () => route,
    useRouter: () => router,
    useUsersStore: () => users,
    useProfileStore: () => profiles,
    supabase: {
      auth: {
        getSession,
        getUser,
      },
    },
    OfflineConnectionCard: {},
    hasCompletedGettingStarted,
  }
  const component = new Function(...Object.keys(bindings), script)(...Object.values(bindings))
  component.render = () => null
  const renderer = createRenderer({
    createComment: () => ({}),
    insert: () => {},
    remove: () => {},
  })
  const app = renderer.createApp(component)
  const instance = app.mount({})
  return { state: instance.$.setupState, users, profiles, app }
}

test('verifies the session and reloads the profile when the app becomes visible', async () => {
  const previousWindow = globalThis.window
  const previousDocument = globalThis.document
  const listeners = {}
  globalThis.window = { addEventListener() {}, removeEventListener() {} }
  globalThis.document = {
    visibilityState: 'visible',
    addEventListener(name, callback) {
      listeners[name] = callback
    },
    removeEventListener(name) {
      delete listeners[name]
    },
  }

  const session = deferred()
  const profile = deferred()
  let sessionCalls = 0
  let profileCalls = 0
  const layout = mountLayout(
    () => {
      sessionCalls++
      return sessionCalls === 1
        ? session.promise
        : Promise.resolve({ data: { session: { user: { id: 'user-1' } } }, error: null })
    },
    async function () {
      profileCalls++
      const result =
        profileCalls === 1
          ? await profile.promise
          : { user_id: 'user-1', fname: 'New', lname: 'Name' }
      this.currentProfile = result
      return result
    },
  )

  try {
    assert.equal(layout.state.isSignedIn, false)
    assert.equal(layout.state.sessionStatus, 'checking')
    session.resolve({ data: { session: { user: { id: 'user-1' } } }, error: null })
    await settle()
    assert.equal(layout.state.isSignedIn, true)
    assert.equal(layout.state.profileLoading, true)
    assert.equal(layout.state.userInitials, '')
    profile.resolve({ user_id: 'user-1', fname: 'First', lname: 'Last' })
    await settle()
    assert.equal(layout.state.userInitials, 'FL')

    globalThis.document.visibilityState = 'hidden'
    listeners.visibilitychange()
    assert.equal(sessionCalls, 1)
    globalThis.document.visibilityState = 'visible'
    listeners.visibilitychange()
    await settle()
    assert.equal(sessionCalls, 2)
    assert.equal(profileCalls, 2)
    assert.equal(layout.state.userInitials, 'NN')
  } finally {
    layout.app.unmount()
    globalThis.window = previousWindow
    globalThis.document = previousDocument
  }
})

test('does not restore a signed-out account when an earlier session check finishes', async () => {
  const previousWindow = globalThis.window
  const previousDocument = globalThis.document
  globalThis.window = { addEventListener() {}, removeEventListener() {} }
  globalThis.document = { addEventListener() {}, removeEventListener() {} }
  const session = deferred()
  const layout = mountLayout(
    () => session.promise,
    async () => assert.fail('Unexpected profile load'),
  )

  try {
    await layout.users.clearCurrentUser()
    await settle()
    session.resolve({ data: { session: { user: { id: 'user-1' } } }, error: null })
    await settle()
    assert.equal(layout.users.currentUser, null)
    assert.equal(layout.state.sessionStatus, 'signed-out')
  } finally {
    layout.app.unmount()
    globalThis.window = previousWindow
    globalThis.document = previousDocument
  }
})

test('keeps the account on session errors and clears it when the session is absent', async () => {
  const previousWindow = globalThis.window
  const previousDocument = globalThis.document
  globalThis.window = { addEventListener() {}, removeEventListener() {} }
  globalThis.document = { addEventListener() {}, removeEventListener() {} }
  let response = { data: { session: null }, error: new Error('Connection unavailable') }
  const layout = mountLayout(
    async () => response,
    async () => assert.fail('Unexpected profile load'),
  )

  try {
    await settle()
    assert.equal(layout.state.sessionStatus, 'error')
    assert.match(layout.state.sessionError, /Connection unavailable/)
    assert.equal(layout.state.isSignedIn, false)
    assert.equal(layout.users.currentUser.user_id, 'user-1')

    response = { data: { session: null }, error: null }
    await layout.state.refreshSessionProfile()
    await settle()
    assert.equal(layout.users.currentUser, null)
    assert.equal(layout.state.sessionStatus, 'signed-out')
  } finally {
    layout.app.unmount()
    globalThis.window = previousWindow
    globalThis.document = previousDocument
  }
})

test('reports profile failures and allows a retry without signing out', async () => {
  const previousWindow = globalThis.window
  const previousDocument = globalThis.document
  globalThis.window = { addEventListener() {}, removeEventListener() {} }
  globalThis.document = { addEventListener() {}, removeEventListener() {} }
  let calls = 0
  const layout = mountLayout(
    async () => ({ data: { session: { user: { id: 'user-1' } } }, error: null }),
    async function () {
      calls++
      if (calls === 1) {
        this.error = 'Connection unavailable'
        return null
      }
      this.error = null
      this.currentProfile = { user_id: 'user-1', fname: 'First', lname: 'Last' }
      return this.currentProfile
    },
  )

  try {
    await settle()
    assert.equal(layout.state.isSignedIn, true)
    assert.match(layout.state.profileError, /Connection unavailable/)
    assert.equal(layout.state.userInitials, '')

    await layout.state.refreshSessionProfile()
    assert.equal(layout.state.profileError, '')
    assert.equal(layout.state.userInitials, 'FL')
  } finally {
    layout.app.unmount()
    globalThis.window = previousWindow
    globalThis.document = previousDocument
  }
})

test('does not report signed-in when server verification fails', async () => {
  const previousWindow = globalThis.window
  const previousDocument = globalThis.document
  globalThis.window = { addEventListener() {}, removeEventListener() {} }
  globalThis.document = { addEventListener() {}, removeEventListener() {} }
  const layout = mountLayout(
    async () => ({ data: { session: { user: { id: 'user-1' } } }, error: null }),
    async () => assert.fail('Unexpected profile load'),
    async () => ({ data: { user: null }, error: new Error('Verification unavailable') }),
  )

  try {
    await settle()
    assert.equal(layout.state.isSignedIn, false)
    assert.equal(layout.state.sessionStatus, 'error')
    assert.match(layout.state.sessionError, /Verification unavailable/)
    assert.equal(layout.users.currentUser.user_id, 'user-1')
  } finally {
    layout.app.unmount()
    globalThis.window = previousWindow
    globalThis.document = previousDocument
  }
})
