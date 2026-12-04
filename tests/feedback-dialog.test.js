import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { compileScript, parse } from '@vue/compiler-sfc'
import { createRenderer, onUnmounted, reactive, ref, watch } from 'vue'
import { sanitizeInput } from '../src/utils/sanitize.js'

const source = readFileSync(
  new URL('../src/components/FeedbackDialog.vue', import.meta.url),
  'utf8',
)
const { descriptor } = parse(source)

test('feedback type selector allows one selection without chips', () => {
  const select = descriptor.template.content.match(/<q-select\b[\s\S]*?\/>/)?.[0]
  assert.ok(select)
  assert.doesNotMatch(select, /\bmultiple\b|\buse-chips\b/)
})

test('submits one feedback type as text and resets the selection', async () => {
  const script = compileScript(descriptor, { id: 'feedback-test' })
    .content.replace(/^import .*\n/gm, '')
    .replace('export default', 'return')
    .replaceAll('import.meta.env', '({})')
  const submitted = []
  const bindings = {
    onUnmounted,
    reactive,
    ref,
    watch,
    useQuasar: () => ({ notify() {} }),
    useRouter: () => ({ push() {} }),
    useUsersStore: () => ({ currentUser: { user_id: 'user-1', email: 'user@example.test' } }),
    useFeedbackStore: () => ({
      async hasReachedRecentSubmissionLimit() {
        return false
      },
      async createFeedback(userId, feedback) {
        submitted.push({ userId, feedback })
        return feedback
      },
    }),
    sanitizeInput,
    notifySuccess() {},
  }
  const component = new Function(...Object.keys(bindings), script)(...Object.values(bindings))
  component.render = () => null
  const renderer = createRenderer({
    createComment: () => ({}),
    insert: () => {},
    remove: () => {},
  })
  const previousFetch = globalThis.fetch
  globalThis.fetch = async () => ({ ok: true })
  const app = renderer.createApp(component)
  const state = app.mount({}).$.setupState

  try {
    assert.equal(state.feedbackForm.feedback_type, null)
    state.feedbackForm.feedback_type = 'Bug'
    state.feedbackForm.subject = 'Subject'
    state.feedbackForm.description = 'Description'
    await state.handleFeedbackSubmit()
    assert.equal(submitted.length, 1)
    assert.equal(submitted[0].feedback.feedback_type, 'Bug')
    assert.equal(state.feedbackForm.feedback_type, null)
  } finally {
    app.unmount()
    globalThis.fetch = previousFetch
  }
})
