import type { WorkflowStage } from '~/models'

/** Sort a copy; retain server order for duplicate or missing positions. */
export function sortWorkflowStages(stages: WorkflowStage[]): WorkflowStage[] {
  return stages.map((stage, index) => ({ stage, index })).sort((a, b) => {
    const position = (stage: WorkflowStage) => {
      const value = Number(stage.ordering)
      return stage.ordering != null && String(stage.ordering).trim() !== '' && Number.isFinite(value) ? value : Infinity
    }
    return position(a.stage) - position(b.stage) || a.index - b.index
  }).map(item => item.stage)
}

export function moveWorkflowStage(stages: WorkflowStage[], from: number, to: number): WorkflowStage[] {
  if (from < 0 || to < 0 || from >= stages.length || to >= stages.length || from === to) return stages.slice()
  const result = stages.slice()
  const [stage] = result.splice(from, 1)
  result.splice(to, 0, stage)
  return result
}

export function stageOrderPayload(stage: WorkflowStage, workflowId: string, ordering: number) {
  return {
    id: stage.id, workflowId: stage.workflowId || workflowId, title: stage.title,
    description: stage.description, ordering, isDefault: String(stage.isDefault),
    targetUsers: (stage.targetUsers || []).map(String), status: stage.status || 'Enabled',
  }
}

/** The legacy endpoint updates one stage at a time; callers must reload after failure. */
export async function persistWorkflowStageOrder(
  stages: WorkflowStage[], workflowId: string,
  update: (payload: ReturnType<typeof stageOrderPayload>) => Promise<boolean>,
) {
  for (let index = 0; index < stages.length; index++) {
    const stage = stages[index]
    if (Number(stage.ordering) === index + 1) continue
    const success = await update(stageOrderPayload(stage, workflowId, index + 1))
    if (!success) throw new Error('Stage order update refused')
  }
}
