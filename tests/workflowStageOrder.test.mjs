import { test } from 'node:test'
import assert from 'node:assert/strict'
import { sortWorkflowStages, moveWorkflowStage, persistWorkflowStageOrder, deleteAndRenumberWorkflowStages } from '../utils/workflowStageOrder.ts'

const stage = (id, ordering) => ({ id, ordering, workflowId: 'wf', title: `Stage ${id}`, description: 'Description', isDefault: 'false', targetUsers: ['12', '34'], status: 'Enabled' })

test('sorts numeric positions stably and moves a newly added last stage anywhere', () => {
  const original = [stage('c', '10'), stage('a', '1'), stage('b', '2'), stage('d', '2')]
  const sorted = sortWorkflowStages(original)
  assert.deepEqual(sorted.map(s => s.id), ['a', 'b', 'd', 'c'])
  assert.deepEqual(moveWorkflowStage(sorted, 3, 0).map(s => s.id), ['c', 'a', 'b', 'd'])
  assert.deepEqual(moveWorkflowStage(sorted, 0, 99), sorted)
  assert.deepEqual(original.map(s => s.id), ['c', 'a', 'b', 'd'])
})

test('saves changed positions in sequence with the stage fields intact', async () => {
  const a = stage('a', '1'), b = stage('b', '2'), c = stage('c', '3')
  const calls = []
  await persistWorkflowStageOrder([c, a, b], 'wf', async payload => { calls.push(payload); return true })
  assert.deepEqual(calls.map(({ id, ordering }) => [id, ordering]), [['c', 1], ['a', 2], ['b', 3]])
  assert.deepEqual(calls[0], { ...c, ordering: 1 })
  calls.length = 0
  await persistWorkflowStageOrder([a, b, c], 'wf', async payload => { calls.push(payload); return true })
  assert.equal(calls.length, 0)
})

test('stops after a refused or failed update so the caller can reload partial results', async () => {
  const list = [stage('c', '3'), stage('a', '1'), stage('b', '2')]
  const calls = []
  await assert.rejects(persistWorkflowStageOrder(list, 'wf', async payload => { calls.push(payload); return calls.length !== 2 }))
  assert.deepEqual(calls.map(c => c.id), ['c', 'a'])
  await assert.rejects(persistWorkflowStageOrder(list, 'wf', async () => { throw new Error('network') }), /network/)
})


test('deleting first, middle, last or only stage renumbers the refreshed remaining list', async () => {
  for (const removed of ['a', 'b', 'c', 'only']) {
    let list = removed === 'only' ? [stage('only', '1')] : [stage('a', '1'), stage('b', '2'), stage('c', '3')]
    let deletes = 0
    const outcome = await deleteAndRenumberWorkflowStages('wf', removed,
      async (_, id) => { deletes++; list = list.filter(s => s.id !== id); return true },
      async () => list.map(s => ({ ...s })),
      async payload => { list = list.map(s => s.id === payload.id ? { ...s, ordering: String(payload.ordering) } : s); return true },
    )
    assert.equal(outcome, 'success')
    assert.equal(deletes, 1)
    assert.deepEqual(list.map(s => Number(s.ordering)), list.map((_, i) => i + 1))
  }
})

test('refused, ambiguous or unconfirmed deletion does not renumber', async () => {
  let updates = 0
  const update = async () => { updates++; return true }
  const load = async () => [stage('a', '1'), stage('b', '2')]
  assert.equal(await deleteAndRenumberWorkflowStages('wf', 'a', async () => false, load, update), 'delete-refused')
  assert.equal(await deleteAndRenumberWorkflowStages('wf', 'a', async () => { throw Error('timeout') }, load, update), 'delete-unknown')
  assert.equal(await deleteAndRenumberWorkflowStages('wf', 'a', async () => true, load, update), 'not-deleted')
  assert.equal(updates, 0)
})

test('reports partial renumbering, verification mismatch and reload failure', async () => {
  let loads = 0
  const remaining = [stage('b', '2'), stage('c', '3')]
  const load = async () => { loads++; return remaining }
  assert.equal(await deleteAndRenumberWorkflowStages('wf', 'a', async () => true, load, async () => false), 'renumber-failed')
  assert.equal(loads, 2)
  assert.equal(await deleteAndRenumberWorkflowStages('wf', 'a', async () => true, load, async () => true), 'verification-failed')
  assert.equal(await deleteAndRenumberWorkflowStages('wf', 'a', async () => true, async () => { throw Error('offline') }, async () => true), 'reload-failed')
})
