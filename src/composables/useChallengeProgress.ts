import { ref, computed } from 'vue'
import type { ChallengeDay, DayStatus } from '../types'
import { useTracking } from './useTracking'

function createInitialDays(): ChallengeDay[] {
  return [
    {
      id: 'day-1',
      dayNumber: 1,
      title: 'Getting Started',
      status: 'in_progress',
      tasks: [
        { id: 'task-1-1', dayId: 'day-1', title: 'Watch today\'s lesson', completed: false, requiresExchange: false },
        { id: 'task-1-2', dayId: 'day-1', title: 'Connect your exchange account', completed: false, requiresExchange: true },
        { id: 'task-1-3', dayId: 'day-1', title: 'Place 1 practice trade', completed: false, requiresExchange: false },
      ],
    },
    {
      id: 'day-2',
      dayNumber: 2,
      title: 'Understanding Markets',
      status: 'locked',
      tasks: [
        { id: 'task-2-1', dayId: 'day-2', title: 'Watch today\'s lesson', completed: false, requiresExchange: false },
        { id: 'task-2-2', dayId: 'day-2', title: 'Analyze 2 market charts', completed: false, requiresExchange: false },
        { id: 'task-2-3', dayId: 'day-2', title: 'Post your analysis screenshot', completed: false, requiresExchange: false },
      ],
    },
    {
      id: 'day-3',
      dayNumber: 3,
      title: 'Risk Management',
      status: 'locked',
      tasks: [
        { id: 'task-3-1', dayId: 'day-3', title: 'Watch today\'s lesson', completed: false, requiresExchange: false },
        { id: 'task-3-2', dayId: 'day-3', title: 'Set up a stop-loss on a trade', completed: false, requiresExchange: false },
      ],
    },
    {
      id: 'day-4',
      dayNumber: 4,
      title: 'Building a Strategy',
      status: 'locked',
      tasks: [
        { id: 'task-4-1', dayId: 'day-4', title: 'Watch today\'s lesson', completed: false, requiresExchange: false },
        { id: 'task-4-2', dayId: 'day-4', title: 'Execute 3 trades using your strategy', completed: false, requiresExchange: false },
        { id: 'task-4-3', dayId: 'day-4', title: 'Post your trade screenshot', completed: false, requiresExchange: false },
      ],
    },
    {
      id: 'day-5',
      dayNumber: 5,
      title: 'Review & Reflect',
      status: 'locked',
      tasks: [
        { id: 'task-5-1', dayId: 'day-5', title: 'Watch today\'s lesson', completed: false, requiresExchange: false },
        { id: 'task-5-2', dayId: 'day-5', title: 'Write your trading journal entry', completed: false, requiresExchange: false },
        { id: 'task-5-3', dayId: 'day-5', title: 'Submit your challenge summary', completed: false, requiresExchange: false },
      ],
    },
  ]
}

function computeDayStatus(day: ChallengeDay, previousDayCompleted: boolean): DayStatus {
  if (day.dayNumber === 1 || previousDayCompleted) {
    return day.tasks.every(t => t.completed) ? 'completed' : 'in_progress'
  }
  return 'locked'
}

// Singleton state — shared across all consumers, consistent with useExchangeConnection.
const days = ref<ChallengeDay[]>(createInitialDays())
let challengeCompletedTracked = false

export function useChallengeProgress() {
  const { track } = useTracking()

  const completedDays = computed(() => days.value.filter(d => d.status === 'completed').length)
  const totalDays = computed(() => days.value.length)
  const isComplete = computed(() => completedDays.value === totalDays.value)

  const activeDay = computed(() =>
    days.value.find(d => d.status === 'in_progress') ?? null
  )

  function recalculateStatuses(): void {
    for (let i = 0; i < days.value.length; i++) {
      const day = days.value[i]
      if (!day) continue

      const previousCompleted = i === 0 || days.value[i - 1]?.status === 'completed'
      const oldStatus = day.status
      day.status = computeDayStatus(day, previousCompleted)

      if (oldStatus !== 'completed' && day.status === 'completed') {
        track({ name: 'day_completed', payload: { dayId: day.id } })
      }
    }

    if (isComplete.value && !challengeCompletedTracked) {
      challengeCompletedTracked = true
      track({ name: 'challenge_completed' })
    }
  }

  // Exchange tasks can only be completed via completeExchangeTask — not toggled manually.
  function toggleTask(dayId: string, taskId: string): void {
    const day = days.value.find(d => d.id === dayId)
    if (!day || day.status === 'locked') return

    const task = day.tasks.find(t => t.id === taskId)
    if (!task || task.requiresExchange) return

    task.completed = !task.completed
    track({ name: 'task_toggled', payload: { dayId, taskId, completed: task.completed } })
    recalculateStatuses()
  }

  function completeExchangeTask(dayId: string, taskId: string): void {
    const day = days.value.find(d => d.id === dayId)
    if (!day) return
    const task = day.tasks.find(t => t.id === taskId)
    if (!task || !task.requiresExchange) return

    task.completed = true
    track({ name: 'task_toggled', payload: { dayId, taskId, completed: true } })
    recalculateStatuses()
  }

  function openDay(dayId: string): void {
    track({ name: 'day_opened', payload: { dayId } })
  }

  return {
    days,
    completedDays,
    totalDays,
    isComplete,
    activeDay,
    toggleTask,
    completeExchangeTask,
    openDay,
  }
}
