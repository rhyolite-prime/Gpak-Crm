import { test } from 'node:test'
import assert from 'node:assert/strict'
import { resolveSelectedUsers, selectedUserIds } from '../utils/workflowStageParticipants.ts'
import { stageOrderPayload } from '../utils/workflowStageOrder.ts'

test('resolves selected participants, preserving users missing from the loaded list', () => {
  const selected = resolveSelectedUsers(['2', 7], [{ id: 2, fullName: 'Ada' }, { id: 3, fullName: 'Sam' }])
  assert.deepEqual(selected, [{ id: 2, fullName: 'Ada' }, { id: 7, fullName: 'User 7 (unavailable)' }])
  assert.deepEqual(selectedUserIds(selected), ['2', '7'])
  assert.deepEqual(resolveSelectedUsers(null, []), [])
  assert.deepEqual(selectedUserIds([]), [])
})

test('stage reorder preserves required participants when supplied by the API', () => {
  const stage = { id: 's', workflowId: 'w', title: 'Stage', description: '', isDefault: 'false', targetUsers: ['4'], status: 'Enabled', requiredParticipants: [2, '7'] }
  assert.deepEqual(stageOrderPayload(stage, 'w', 1).requiredParticipants, ['2', '7'])
  assert.deepEqual(stageOrderPayload({ ...stage, requiredParticipants: [] }, 'w', 1).requiredParticipants, [])
  assert.equal('requiredParticipants' in stageOrderPayload({ ...stage, requiredParticipants: undefined }, 'w', 1), false)
})
