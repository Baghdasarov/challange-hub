<script setup lang="ts">
import type { Task } from '../types'
import ExchangeConnection from './ExchangeConnection.vue'

defineProps<{
  task: Task
}>()

defineEmits<{
  toggle: [taskId: string]
  exchangeConnected: [taskId: string]
}>()
</script>

<template>
  <li class="flex items-start gap-3 py-2">
    <button
      v-if="!task.requiresExchange"
      :aria-label="`Mark '${task.title}' as ${task.completed ? 'incomplete' : 'complete'}`"
      class="mt-0.5 w-5 h-5 rounded border-2 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
      :class="[
        task.completed
          ? 'bg-indigo-500 border-indigo-500 text-white'
          : 'border-gray-400 hover:border-indigo-400',
      ]"
      @click="$emit('toggle', task.id)"
    >
      <svg v-if="task.completed" class="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
        <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd" />
      </svg>
    </button>
    <div v-else class="mt-0.5 w-5 h-5 shrink-0" />

    <div class="flex-1 min-w-0">
      <span
        class="text-sm"
        :class="task.completed ? 'text-gray-400 line-through' : 'text-gray-700'"
      >
        {{ task.title }}
      </span>

      <div v-if="task.requiresExchange" class="mt-2">
        <ExchangeConnection
          :task-completed="task.completed"
          @connected="$emit('exchangeConnected', task.id)"
        />
      </div>
    </div>
  </li>
</template>
