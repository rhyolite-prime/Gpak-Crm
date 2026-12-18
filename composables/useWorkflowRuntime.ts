import type { WorkflowInstanceRef, WorkflowRuntimeState, WorkflowRuntimeAction } from '~/models/workflowInstances'
import { WorkflowInstanceError, findWorkflowInstanceForEntity, getWorkflowInstanceActions, getWorkflowInstanceState } from '~/services/workflowInstances'

type LoadStatus = 'idle' | 'loading' | 'ready' | 'missing' | 'forbidden' | 'error'

export function useWorkflowRuntime() {
  const status = ref<LoadStatus>('idle')
  const instance = ref<WorkflowInstanceRef | null>(null)
  const state = ref<WorkflowRuntimeState | null>(null)
  const actions = ref<WorkflowRuntimeAction[]>([])
  let generation = 0

  function clear() {
    generation++
    status.value = 'idle'
    instance.value = null
    state.value = null
    actions.value = []
  }

  async function load(entityId: string) {
    clear()
    const current = generation
    status.value = 'loading'
    try {
      const found = await findWorkflowInstanceForEntity('ProductionRequest', entityId)
      if (current !== generation) return
      if (!found) { status.value = 'missing'; return }
      if (!found.id) throw new Error('Invalid instance response')
      const [runtimeState, availableActions] = await Promise.all([
        getWorkflowInstanceState(found.id), getWorkflowInstanceActions(found.id),
      ])
      if (current !== generation) return
      if (!runtimeState || typeof runtimeState.currentStageTitle !== 'string' || !Array.isArray(availableActions)) throw new Error('Invalid workflow response')
      instance.value = found
      state.value = runtimeState
      actions.value = availableActions
      status.value = 'ready'
    } catch (error: any) {
      if (current !== generation) return
      const code = error?.statusCode ?? error?.status ?? error?.response?.status
      status.value = (error instanceof WorkflowInstanceError && error.forbidden) || code === 401 || code === 403 ? 'forbidden' : 'error'
    }
  }
  return { status, instance, state, actions, load, clear }
}
