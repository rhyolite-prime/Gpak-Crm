import { test } from 'node:test'
import assert from 'node:assert/strict'
import { findWorkflowInstanceForEntity, getWorkflowInstanceState, getWorkflowInstanceActions, getWorkflowInstanceTrail, fireWorkflowInstanceAction } from '../services/workflowInstances.ts'

test('workflow client passes the runtime identifiers and version without inferring a stage', async () => {
  const calls = []
  globalThis.httpClient = async (path, options) => { calls.push({ path, options }); return { success: true, result: path.endsWith('FindForEntity') ? null : {} } }
  try {
    assert.equal(await findWorkflowInstanceForEntity('ProductionRequest', 'request/1'), null)
    await getWorkflowInstanceState('instance')
    await getWorkflowInstanceActions('instance')
    await getWorkflowInstanceTrail('instance')
    const input = { workflowInstanceId: 'instance', triggerKey: 'rework', reason: 'Fix', rowVersion: 3, payload: null }
    await fireWorkflowInstanceAction(input)
    assert.deepEqual(calls, [
      { path: 'WorkflowInstance/FindForEntity', options: { query: { entityType: 'ProductionRequest', entityId: 'request/1' } } },
      { path: 'WorkflowInstance/GetState', options: { query: { workflowInstanceId: 'instance' } } },
      { path: 'WorkflowInstance/GetActions', options: { query: { workflowInstanceId: 'instance' } } },
      { path: 'WorkflowInstance/GetTrail', options: { query: { workflowInstanceId: 'instance' } } },
      { path: 'WorkflowInstance/Fire', options: { method: 'post', body: input } },
    ])
  } finally { delete globalThis.httpClient }
})

test('failed ABP envelopes are not mistaken for missing instances or successes', async () => {
  try {
    globalThis.httpClient = async () => ({ success: false, error: { message: 'sensitive' } })
    await assert.rejects(findWorkflowInstanceForEntity('ProductionRequest', '1'), error => !error.forbidden && !error.message.includes('sensitive'))
    globalThis.httpClient = async () => ({ success: false, unAuthorizedRequest: true })
    await assert.rejects(getWorkflowInstanceActions('1'), error => error.forbidden)
    globalThis.httpClient = async () => { throw Object.assign(new Error('Forbidden'), { statusCode: 403 }) }
    await assert.rejects(getWorkflowInstanceState('1'), { statusCode: 403 })
  } finally { delete globalThis.httpClient }
})
