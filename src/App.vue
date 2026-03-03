<script setup lang="ts">
import { onMounted } from 'vue'
import { useChallengeProgress } from './composables/useChallengeProgress'
import { useTracking } from './composables/useTracking'
import ProgressBar from './components/ProgressBar.vue'
import NextActionBanner from './components/NextActionBanner.vue'
import DayCard from './components/DayCard.vue'

const { days, completedDays, totalDays, isComplete, activeDay, toggleTask, completeExchangeTask, openDay } = useChallengeProgress()
const { track } = useTracking()

onMounted(() => {
  track({ name: 'challenge_dashboard_viewed' })
})

function scrollToDay(dayId: string) {
  const el = document.getElementById(dayId)
  el?.scrollIntoView({ behavior: 'smooth', block: 'center' })
}
</script>

<template>
  <div class="min-h-screen bg-gray-50">
    <div class="max-w-2xl mx-auto px-4 py-8 space-y-6">
      <!-- Header -->
      <header class="text-center">
        <h1 class="text-3xl font-bold text-gray-900">ChallengeHub</h1>
        <p class="text-gray-500 mt-1">5-Day Trading Challenge</p>
      </header>

      <!-- Progress Bar -->
      <ProgressBar :completed="completedDays" :total="totalDays" />

      <!-- Next Action / Completion Banner -->
      <NextActionBanner
        :active-day="activeDay"
        :is-complete="isComplete"
        @scroll-to-day="scrollToDay"
      />

      <!-- Day Cards -->
      <div class="space-y-4">
        <DayCard
          v-for="day in days"
          :key="day.id"
          :day="day"
          @toggle-task="toggleTask"
          @exchange-connected="completeExchangeTask"
          @day-opened="openDay"
        />
      </div>
    </div>
  </div>
</template>
