// Provisional DTOs based on the integration plan. Verify against the deployed API
// or replace with generated types before enabling the runtime preview.
export interface WorkflowInstanceRef { id: string }
export interface WorkflowRuntimeState {
  currentStageTitle: string
  rowVersion: number
  completedAt?: string | null
}
export interface WorkflowRuntimeAction {
  triggerKey: string
  title: string
  toStageTitle?: string | null
  direction?: string | number
  isBackward?: boolean
  requiresReason: boolean
  isPermitted: boolean
  blockedReason?: string | null
}
export interface WorkflowFireInput {
  workflowInstanceId: string
  triggerKey: string
  reason: string | null
  rowVersion: number
  payload: unknown | null
}
// The exact result and trail shapes must be verified before rendering their fields.
export type WorkflowTransitionResult = Record<string, unknown>
export type WorkflowTrail = unknown
