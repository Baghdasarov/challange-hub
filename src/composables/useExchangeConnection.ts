import { ref, readonly } from 'vue'
import type { ExchangeStatus, ExchangeErrorType } from '../types'
import { checkExchangeConnection, ExchangeTimeoutError, ExchangeAbortedError } from '../services/exchangeApi'
import { useTracking } from './useTracking'

const INITIAL_BACKOFF_MS = 1000
const MAX_BACKOFF_MS = 16000
const CIRCUIT_BREAKER_THRESHOLD = 3
const CIRCUIT_BREAKER_COOLDOWN_MS = 30000

// Singleton state — one exchange connection per app, shared across all consumers.
const status = ref<ExchangeStatus>({
  state: 'idle',
  error: null,
  retryCount: 0,
})

const consecutiveFailures = ref(0)
const circuitOpen = ref(false)
const circuitOpenedAt = ref<number | null>(null)
const retryWaiting = ref(false)
let activeController: AbortController | null = null
let activeRequest: Promise<void> | null = null

export function useExchangeConnection() {
  const { track } = useTracking()

  function getBackoffDelay(): number {
    const exponent = Math.max(0, status.value.retryCount - 1)
    return Math.min(INITIAL_BACKOFF_MS * Math.pow(2, exponent), MAX_BACKOFF_MS)
  }

  function checkCircuitCooldown(): boolean {
    if (!circuitOpen.value) return false
    if (circuitOpenedAt.value && Date.now() - circuitOpenedAt.value > CIRCUIT_BREAKER_COOLDOWN_MS) {
      circuitOpen.value = false
      circuitOpenedAt.value = null
      consecutiveFailures.value = 0
      return false
    }
    return true
  }

  async function connect(): Promise<void> {
    if (status.value.state === 'connected') return
    if (activeRequest) return activeRequest

    if (checkCircuitCooldown()) {
      status.value = {
        state: 'error',
        error: 'Exchange is temporarily unavailable. Please wait before retrying.',
        retryCount: status.value.retryCount,
      }
      return
    }

    activeController = new AbortController()
    activeRequest = executeConnect(activeController.signal)
    try {
      await activeRequest
    } finally {
      activeRequest = null
      activeController = null
    }
  }

  async function executeConnect(signal: AbortSignal): Promise<void> {
    status.value = {
      state: 'loading',
      error: null,
      retryCount: status.value.retryCount,
    }

    const startTime = Date.now()
    track({ name: 'exchange_connection_attempted', payload: { timestamp: startTime } })

    try {
      const response = await checkExchangeConnection(signal)

      if (response.success) {
        consecutiveFailures.value = 0
        circuitOpen.value = false
        circuitOpenedAt.value = null
        status.value = { state: 'connected', error: null, retryCount: 0 }
        track({
          name: 'exchange_connection_succeeded',
          payload: { timestamp: Date.now(), responseTime: Date.now() - startTime },
        })
      } else {
        handleFailure(response.error, response.message)
      }
    } catch (err) {
      if (err instanceof ExchangeAbortedError) return

      const errorType: ExchangeErrorType = err instanceof ExchangeTimeoutError ? 'timeout' : 'network_error'
      const message = err instanceof ExchangeTimeoutError
        ? 'Connection timed out. The exchange may be experiencing issues.'
        : 'An unexpected error occurred. Please try again.'
      handleFailure(errorType, message)
    }
  }

  function handleFailure(errorType: ExchangeErrorType, message: string): void {
    consecutiveFailures.value++

    let errorMessage = message
    if (consecutiveFailures.value >= CIRCUIT_BREAKER_THRESHOLD) {
      circuitOpen.value = true
      circuitOpenedAt.value = Date.now()
      errorMessage = `Exchange connection failed ${CIRCUIT_BREAKER_THRESHOLD} times in a row. Auto-retry paused for 30 seconds.`
    }

    status.value = {
      state: 'error',
      error: errorMessage,
      retryCount: status.value.retryCount + 1,
    }

    track({
      name: 'exchange_connection_failed',
      payload: {
        timestamp: Date.now(),
        errorType,
        willRetry: !circuitOpen.value,
      },
    })
  }

  async function retryConnect(): Promise<void> {
    if (status.value.retryCount > 0) {
      const delay = getBackoffDelay()
      retryWaiting.value = true
      await new Promise(resolve => setTimeout(resolve, delay))
      retryWaiting.value = false
    }
    await connect()
  }

  function reset(): void {
    activeController?.abort()
    activeController = null
    activeRequest = null
    status.value = { state: 'idle', error: null, retryCount: 0 }
    consecutiveFailures.value = 0
    circuitOpen.value = false
    circuitOpenedAt.value = null
    retryWaiting.value = false
  }

  return {
    status: readonly(status),
    isCircuitOpen: readonly(circuitOpen),
    retryWaiting: readonly(retryWaiting),
    connect,
    retryConnect,
    reset,
  }
}
