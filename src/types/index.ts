export interface Task {
  id: string
  dayId: string
  title: string
  completed: boolean
  requiresExchange: boolean
}

export type DayStatus = 'locked' | 'in_progress' | 'completed'

export interface ChallengeDay {
  id: string
  dayNumber: number
  title: string
  tasks: Task[]
  status: DayStatus
}

export type ExchangeConnectionState = 'idle' | 'loading' | 'connected' | 'error'

export interface ExchangeStatus {
  state: ExchangeConnectionState
  error: string | null
  retryCount: number
}

export type ExchangeApiResponse =
  | { success: true; accountId: string; connectedAt: string }
  | { success: false; error: ExchangeErrorType; message: string }

export type ExchangeErrorType = 'timeout' | 'server_error' | 'network_error'

export type TrackingEvent =
  | { name: 'challenge_dashboard_viewed' }
  | { name: 'day_opened'; payload: { dayId: string } }
  | { name: 'task_toggled'; payload: { dayId: string; taskId: string; completed: boolean } }
  | { name: 'day_completed'; payload: { dayId: string } }
  | { name: 'challenge_completed' }
  | { name: 'exchange_connection_attempted'; payload: { timestamp: number } }
  | { name: 'exchange_connection_succeeded'; payload: { timestamp: number; responseTime: number } }
  | { name: 'exchange_connection_failed'; payload: { timestamp: number; errorType: ExchangeErrorType; willRetry: boolean } }
