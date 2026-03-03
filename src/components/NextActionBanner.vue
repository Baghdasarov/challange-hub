<script setup lang="ts">
import type { ChallengeDay } from '../types'

defineProps<{
  activeDay: ChallengeDay | null
  isComplete: boolean
}>()

defineEmits<{
  scrollToDay: [dayId: string]
}>()
</script>

<template>
  <section aria-live="polite">
    <div
      v-if="isComplete"
      class="rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 p-6 text-white shadow-lg"
    >
      <div class="flex items-center gap-3">
        <span class="text-3xl" aria-hidden="true">{{ '\u{1F3C6}' }}</span>
        <div>
          <h2 class="text-xl font-bold">Challenge Complete!</h2>
          <p class="text-emerald-100 mt-1">Congratulations! You've completed all 5 days of the trading challenge.</p>
        </div>
      </div>
    </div>

    <div
      v-else-if="activeDay"
      class="rounded-xl bg-gradient-to-r from-indigo-500 to-purple-500 p-6 text-white shadow-lg"
    >
      <div class="flex items-center justify-between flex-wrap gap-4">
        <div>
          <p class="text-indigo-200 text-sm font-medium uppercase tracking-wide">Next Action</p>
          <h2 class="text-xl font-bold mt-1">Day {{ activeDay.dayNumber }}: {{ activeDay.title }}</h2>
          <p class="text-indigo-100 mt-1">
            {{ activeDay.tasks.filter(t => t.completed).length }} of {{ activeDay.tasks.length }} tasks completed
          </p>
        </div>
        <button
          class="px-5 py-2.5 bg-white text-indigo-600 font-semibold rounded-lg hover:bg-indigo-50 transition-colors shadow-sm cursor-pointer"
          @click="$emit('scrollToDay', activeDay.id)"
        >
          Continue
        </button>
      </div>
    </div>
  </section>
</template>
