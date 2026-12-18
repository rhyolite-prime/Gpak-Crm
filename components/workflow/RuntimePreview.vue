<template>
  <section aria-live="polite" class="rounded-lg border border-gray-200 bg-gray-50 p-4 text-sm text-gray-700">
    <h3 class="font-semibold">Workflow runtime (read-only preview)</h3>
    <p v-if="status === 'loading'" class="mt-2">Loading workflow state…</p>
    <p v-else-if="status === 'missing'" class="mt-2">No workflow instance was found. Transitions are unavailable; contact an administrator.</p>
    <p v-else-if="status === 'forbidden'" class="mt-2">You do not have access to this workflow state.</p>
    <div v-else-if="status === 'error'" class="mt-2">
      <p>Unable to load workflow state. Please try again.</p>
      <button type="button" class="underline mt-2" @click="load(requestId)">Retry</button>
    </div>
    <template v-else-if="status === 'ready' && state">
      <p class="mt-2">Current stage: <strong>{{ state.currentStageTitle }}</strong></p>
      <p v-if="state.completedAt" class="mt-1">Workflow completed.</p>
      <p v-if="actions.length === 0" class="mt-2">No actions are currently offered.</p>
      <ul v-else class="mt-3 space-y-2">
        <li v-for="action in actions" :key="action.triggerKey" class="rounded border border-gray-200 bg-white p-3">
          <p class="font-medium">{{ action.title }}<span v-if="action.toStageTitle"> → {{ action.toStageTitle }}</span></p>
          <p v-if="action.isBackward || action.direction != null" class="text-gray-500">{{ action.isBackward ? 'Backward' : action.direction }}</p>
          <p v-if="action.requiresReason" class="text-gray-500">Reason required</p>
          <p v-if="!action.isPermitted" class="text-gray-600">Unavailable<span v-if="action.blockedReason">: {{ action.blockedReason }}</span></p>
        </li>
      </ul>
      <p class="mt-3 text-gray-500">Actions cannot be executed from this preview until business action ownership and backend safety are verified.</p>
    </template>
  </section>
</template>
<script setup lang="ts">
const props = defineProps<{ requestId: string }>()
const { status, state, actions, load, clear } = useWorkflowRuntime()
watch(() => props.requestId, id => { if (id) load(id); else clear() }, { immediate: true })
onUnmounted(clear)
</script>
