<script setup lang="ts">
defineProps<{
  completed: number
  total: number
}>()
</script>

<template>
  <div class="w-full">
    <div class="flex items-center justify-between mb-2">
      <span class="text-sm font-medium text-gray-700">Overall Progress</span>
      <span class="text-sm font-semibold text-indigo-600">{{ completed }} / {{ total }} days complete</span>
    </div>
    <div
      class="w-full h-3 bg-gray-200 rounded-full overflow-hidden"
      role="progressbar"
      :aria-valuenow="completed"
      :aria-valuemin="0"
      :aria-valuemax="total"
      :aria-label="`${completed} of ${total} days complete`"
    >
      <div
        class="h-full bg-indigo-500 rounded-full transition-all duration-500 ease-out"
        :style="{ width: `${total > 0 ? (completed / total) * 100 : 0}%` }"
      />
    </div>
  </div>
</template>
