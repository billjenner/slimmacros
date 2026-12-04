import assert from 'node:assert/strict'
import test from 'node:test'
import { createMemoryHistory, createRouter } from 'vue-router'
import {
  getLoginPath,
  getStartPath,
  hasCompletedFoodSetup,
  hasCompletedGettingStarted,
  saveDisclaimerAcknowledgement,
  saveGettingStartedCompletion,
} from '../src/utils/getting-started.js'

const router = createRouter({
  history: createMemoryHistory(),
  routes: [
    { path: '/log', component: {} },
    { path: '/items', component: {} },
  ],
})

test('only hides Getting Started after disclaimer acknowledgement and final completion', () => {
  assert.equal(hasCompletedGettingStarted('user-1', null), false)
  assert.equal(hasCompletedGettingStarted('user-1', { user_id: 'user-1' }), false)
  assert.equal(
    hasCompletedGettingStarted('user-1', { user_id: 'user-1', getting_started_completed: false }),
    false,
  )
  assert.equal(
    hasCompletedGettingStarted('user-1', {
      user_id: 'user-1',
      disclaimer_acknowledged: false,
      getting_started_completed: true,
    }),
    false,
  )
  assert.equal(
    hasCompletedGettingStarted('user-1', { user_id: 'user-2', getting_started_completed: true }),
    false,
  )
  assert.equal(
    hasCompletedGettingStarted('user-1', {
      user_id: 'user-1',
      disclaimer_acknowledged: true,
      getting_started_completed: true,
    }),
    true,
  )
})

test('only celebrates food setup when all three steps are complete', () => {
  assert.equal(hasCompletedFoodSetup(true, true, true), true)
  assert.equal(hasCompletedFoodSetup(false, true, true), false)
  assert.equal(hasCompletedFoodSetup(true, false, true), false)
  assert.equal(hasCompletedFoodSetup(true, true, false), false)
  assert.equal(hasCompletedFoodSetup(null, true, true), false)
})

test('saves completion for the selected account', async () => {
  const calls = []
  const query = {
    update(value) {
      calls.push(['update', value])
      return this
    },
    eq(field, value) {
      calls.push(['eq', field, value])
      return this
    },
    select(value) {
      calls.push(['select', value])
      return this
    },
    async single() {
      return { data: { getting_started_completed: true }, error: null }
    },
  }
  const client = {
    from(table) {
      calls.push(['from', table])
      return query
    },
  }

  await saveGettingStartedCompletion(client, 'user-1')
  assert.deepEqual(calls, [
    ['from', 'profile'],
    ['update', { getting_started_completed: true }],
    ['eq', 'user_id', 'user-1'],
    ['select', 'getting_started_completed'],
  ])
})

test('does not report completion when the database update fails', async () => {
  const failure = new Error('Database unavailable')
  const query = {
    update() {
      return this
    },
    eq() {
      return this
    },
    select() {
      return this
    },
    async single() {
      return { data: null, error: failure }
    },
  }
  await assert.rejects(saveGettingStartedCompletion({ from: () => query }, 'user-1'), failure)
})

test('saves disclaimer acknowledgement for the selected account', async () => {
  const calls = []
  const query = {
    update(value) {
      calls.push(['update', value])
      return this
    },
    eq(field, value) {
      calls.push(['eq', field, value])
      return this
    },
    select(value) {
      calls.push(['select', value])
      return this
    },
    async single() {
      return { data: { disclaimer_acknowledged: true }, error: null }
    },
  }
  const client = {
    from(table) {
      calls.push(['from', table])
      return query
    },
  }

  await saveDisclaimerAcknowledgement(client, 'user-1')
  assert.deepEqual(calls, [
    ['from', 'profile'],
    ['update', { disclaimer_acknowledged: true }],
    ['eq', 'user_id', 'user-1'],
    ['select', 'disclaimer_acknowledged'],
  ])
})

test('does not report disclaimer acknowledgement when the database update fails', async () => {
  const failure = new Error('Database unavailable')
  const query = {
    update() {
      return this
    },
    eq() {
      return this
    },
    select() {
      return this
    },
    async single() {
      return { data: null, error: failure }
    },
  }

  await assert.rejects(saveDisclaimerAcknowledgement({ from: () => query }, 'user-1'), failure)
})

test('chooses a start page from the current user food logs', async () => {
  const store = {
    error: null,
    async loadFoodLogs(userId) {
      assert.equal(userId, 'user-1')
      return this.logs
    },
    logs: [],
  }

  assert.equal(await getStartPath(store, 'user-1'), '/getting-started')
  store.logs = [{ food_log_id: 1 }]
  assert.equal(await getStartPath(store, 'user-1'), '/log')
})

test('does not choose a page when food logs cannot be loaded', async () => {
  const store = {
    error: 'Unable to load food logs.',
    async loadFoodLogs() {
      return []
    },
  }

  await assert.rejects(getStartPath(store, 'user-1'), /Unable to load food logs/)
})

test('checks food logs before honoring a login redirect to Log', async () => {
  const store = {
    error: null,
    logs: [],
    async loadFoodLogs(userId) {
      assert.equal(userId, 'user-1')
      return this.logs
    },
  }

  assert.equal(await getLoginPath(store, 'user-1', '/log', router), '/getting-started')
  assert.equal(await getLoginPath(store, 'user-1', null, router), '/getting-started')
  assert.equal(await getLoginPath(store, 'user-1', '/log?tab=workouts', router), '/getting-started')
  store.logs = [{ food_log_id: 1 }]
  assert.equal(await getLoginPath(store, 'user-1', null, router), '/log')
  assert.equal(
    await getLoginPath(store, 'user-1', '/log?tab=workouts', router),
    '/log?tab=workouts',
  )
})

test('does not follow a Log redirect when food log lookup fails', async () => {
  const store = {
    error: 'Unable to load food logs.',
    async loadFoodLogs() {
      return []
    },
  }

  await assert.rejects(getLoginPath(store, 'user-1', '/log', router), /Unable to load food logs/)
})

test('preserves non-Log login redirects without loading food logs', async () => {
  const store = {
    async loadFoodLogs() {
      assert.fail('Unexpected food log lookup')
    },
  }

  assert.equal(
    await getLoginPath(store, 'user-1', '/items?tab=profile', router),
    '/items?tab=profile',
  )
})
