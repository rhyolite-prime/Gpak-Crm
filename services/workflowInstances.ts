import type { BaseApiResponse } from '~/models'
import type { WorkflowInstanceRef, WorkflowRuntimeState, WorkflowRuntimeAction, WorkflowFireInput, WorkflowTransitionResult, WorkflowTrail } from '~/models/workflowInstances'

function unwrap<T>(response: BaseApiResponse<T>): T {
  if (response.unAuthorizedRequest) throw new WorkflowInstanceError('You are not authorized to view this workflow.', true)
  if (response.success === false) throw new WorkflowInstanceError('The workflow request could not be completed.', false)
  return response.result
}

export class WorkflowInstanceError extends Error {
  forbidden: boolean
  constructor(message: string, forbidden: boolean) { super(message); this.forbidden = forbidden }
}

export async function findWorkflowInstanceForEntity(entityType: string, entityId: string) {
  return unwrap(await httpClient<BaseApiResponse<WorkflowInstanceRef | null>>('WorkflowInstance/FindForEntity', { query: { entityType, entityId } }))
}
export async function getWorkflowInstanceState(workflowInstanceId: string) {
  return unwrap(await httpClient<BaseApiResponse<WorkflowRuntimeState>>('WorkflowInstance/GetState', { query: { workflowInstanceId } }))
}
export async function getWorkflowInstanceActions(workflowInstanceId: string) {
  return unwrap(await httpClient<BaseApiResponse<WorkflowRuntimeAction[]>>('WorkflowInstance/GetActions', { query: { workflowInstanceId } }))
}
export async function getWorkflowInstanceTrail(workflowInstanceId: string) {
  return unwrap(await httpClient<BaseApiResponse<WorkflowTrail>>('WorkflowInstance/GetTrail', { query: { workflowInstanceId } }))
}
// Not wired to UI: action ownership and backend safety must be approved first.
export async function fireWorkflowInstanceAction(input: WorkflowFireInput) {
  return unwrap(await httpClient<BaseApiResponse<WorkflowTransitionResult>>('WorkflowInstance/Fire', { method: 'post', body: input }))
}
