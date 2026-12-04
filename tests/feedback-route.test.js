import assert from 'node:assert/strict'
import test from 'node:test'
import { createMemoryHistory, createRouter } from 'vue-router'
import routes from '../src/router/routes.js'

test('feedback submission requires sign-in while the feedback list remains admin-only', () => {
  const router = createRouter({ history: createMemoryHistory(), routes })
  const feedback = router.resolve('/feedback')
  const list = router.resolve('/feedback-list')

  assert.equal(feedback.matched.at(-1).path, '/feedback')
  assert.equal(feedback.matched.some((record) => record.meta.requiresAuth), true)
  assert.equal(feedback.matched.some((record) => record.meta.requiresAdmin), false)
  assert.equal(list.matched.at(-1).path, '/feedback-list')
  assert.equal(list.meta.requiresAuth, true)
  assert.equal(list.meta.requiresAdmin, true)
})
