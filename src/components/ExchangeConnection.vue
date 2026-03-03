<script setup lang="ts">
import { useExchangeConnection } from '../composables/useExchangeConnection'

defineProps<{
  taskCompleted: boolean
}>()

const emit = defineEmits<{
  connected: []
}>()

const { status, isCircuitOpen, retryWaiting, connect, retryConnect } = useExchangeConnection()

async function handleConnect() {
  await connect()
  if (status.value.state === 'connected') {
    emit('connected')
  }
}

async function handleRetry() {
  await retryConnect()
  if (status.value.state === 'connected') {
    emit('connected')
  }
}
</script>

<template>
  <div aria-live="polite">
    <div v-if="taskCompleted || status.state === 'connected'" class="flex items-center gap-2 text-emerald-600 text-sm font-medium">
      <svg class="w-5 h-5" aria-hidden="true" fill="currentColor" viewBox="0 0 20 20">
        <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd" />
      </svg>
      Exchange connected
    </div>

    <div v-else-if="retryWaiting" class="flex items-center gap-3" role="status">
      <div class="w-5 h-5 border-2 border-amber-300 border-t-amber-600 rounded-full animate-spin" aria-hidden="true" />
      <span class="text-sm text-amber-700">Waiting before retry...</span>
    </div>

    <div v-else-if="status.state === 'loading'" class="flex items-center gap-3" role="status">
      <div class="w-5 h-5 border-2 border-indigo-300 border-t-indigo-600 rounded-full animate-spin" aria-hidden="true" />
      <span class="text-sm text-gray-600">Connecting to exchange...</span>
    </div>

    <div v-else-if="status.state === 'error'" class="space-y-2">
      <div class="flex items-start gap-2 p-3 bg-red-50 border border-red-200 rounded-lg" role="alert">
        <svg class="w-5 h-5 text-red-500 mt-0.5 shrink-0" aria-hidden="true" fill="currentColor" viewBox="0 0 20 20">
          <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clip-rule="evenodd" />
        </svg>
        <div class="flex-1">
          <p class="text-sm text-red-700">{{ status.error }}</p>
          <p v-if="status.retryCount > 0" class="text-xs text-red-500 mt-1">
            Attempt {{ status.retryCount }} failed
          </p>
        </div>
      </div>
      <button
        :disabled="isCircuitOpen"
        class="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
        @click="handleRetry"
      >
        {{ isCircuitOpen ? 'Retry paused \u2014 please wait' : 'Retry Connection' }}
      </button>
    </div>

    <div v-else>
      <button
        class="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors cursor-pointer"
        @click="handleConnect"
      >
        Connect Exchange
      </button>
    </div>
  </div>
</template>
