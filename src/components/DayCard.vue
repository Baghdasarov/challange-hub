<script setup lang="ts">
import { ref, watch } from 'vue'
import type { ChallengeDay } from '../types'
import TaskItem from './TaskItem.vue'

const props = defineProps<{
  day: ChallengeDay
}>()

const emit = defineEmits<{
  toggleTask: [dayId: string, taskId: string]
  exchangeConnected: [dayId: string, taskId: string]
  dayOpened: [dayId: string]
}>()

const expanded = ref(props.day.status === 'in_progress')

watch(
  () => props.day.status,
  (newStatus) => {
    if (newStatus === 'in_progress') expanded.value = true
  },
)

function toggle() {
  if (props.day.status === 'locked') return
  expanded.value = !expanded.value
  if (expanded.value) {
    emit('dayOpened', props.day.id)
  }
}

const statusConfig = {
  locked: { label: 'Locked', bg: 'bg-gray-100', text: 'text-gray-400', border: 'border-gray-200', icon: '\u{1F512}' },
  in_progress: { label: 'In Progress', bg: 'bg-white', text: 'text-indigo-600', border: 'border-indigo-200', icon: '\u25B6\uFE0F' },
  completed: { label: 'Completed', bg: 'bg-emerald-50', text: 'text-emerald-600', border: 'border-emerald-200', icon: '\u2705' },
} as const
</script>

<template>
  <div
    :id="day.id"
    class="rounded-xl border-2 transition-all duration-300"
    :class="[statusConfig[day.status].border, statusConfig[day.status].bg, day.status === 'locked' ? 'opacity-60' : '']"
  >
    <button
      :aria-expanded="expanded"
      :aria-label="`Day ${day.dayNumber}: ${day.title} — ${statusConfig[day.status].label}`"
      class="w-full flex items-center justify-between p-4 text-left"
      :class="day.status === 'locked' ? 'cursor-not-allowed opacity-70' : 'cursor-pointer'"
      :disabled="day.status === 'locked'"
      @click="toggle"
    >
      <div class="flex items-center gap-3">
        <span class="text-xl" aria-hidden="true">{{ statusConfig[day.status].icon }}</span>
        <div>
          <h3 class="font-semibold text-gray-900">Day {{ day.dayNumber }}: {{ day.title }}</h3>
          <p class="text-xs mt-0.5" :class="statusConfig[day.status].text">
            {{ statusConfig[day.status].label }}
            <template v-if="day.status !== 'locked'">
              &middot; {{ day.tasks.filter(t => t.completed).length }}/{{ day.tasks.length }} tasks
            </template>
          </p>
        </div>
      </div>
      <svg
        v-if="day.status !== 'locked'"
        class="w-5 h-5 text-gray-400 transition-transform duration-200"
        :class="{ 'rotate-180': expanded }"
        aria-hidden="true"
        fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"
      >
        <path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" />
      </svg>
    </button>

    <div v-if="expanded && day.status !== 'locked'" class="px-4 pb-4">
      <ul class="divide-y divide-gray-100" role="list">
        <TaskItem
          v-for="task in day.tasks"
          :key="task.id"
          :task="task"
          @toggle="emit('toggleTask', day.id, $event)"
          @exchange-connected="emit('exchangeConnected', day.id, $event)"
        />
      </ul>
    </div>
  </div>
</template>
