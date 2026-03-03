import type { ExchangeApiResponse, ExchangeErrorType } from '../types'

const SIMULATED_LATENCY_MS = { min: 500, max: 2000 } as const
const TIMEOUT_MS = 5000
const FAILURE_RATE = 0.3

function randomLatency(): number {
  return Math.random() * (SIMULATED_LATENCY_MS.max - SIMULATED_LATENCY_MS.min) + SIMULATED_LATENCY_MS.min
}

const ERROR_TYPES: ExchangeErrorType[] = ['timeout', 'server_error', 'network_error']

function randomErrorType(): ExchangeErrorType {
  return ERROR_TYPES[Math.floor(Math.random() * ERROR_TYPES.length)] ?? 'server_error'
}

export function checkExchangeConnection(signal?: AbortSignal): Promise<ExchangeApiResponse> {
  const latency = randomLatency()

  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new ExchangeAbortedError())
      return
    }

    let settled = false

    function settle() {
      settled = true
      clearTimeout(latencyTimer)
      clearTimeout(timeoutTimer)
      signal?.removeEventListener('abort', onAbort)
    }

    function onAbort() {
      if (settled) return
      settle()
      reject(new ExchangeAbortedError())
    }

    signal?.addEventListener('abort', onAbort)

    const latencyTimer = setTimeout(() => {
      if (settled) return
      settle()

      const shouldFail = Math.random() < FAILURE_RATE

      if (shouldFail) {
        const errorType = randomErrorType()
        if (errorType === 'timeout') {
          reject(new ExchangeTimeoutError())
        } else {
          resolve({
            success: false,
            error: errorType,
            message: errorType === 'server_error'
              ? 'Exchange server returned 500'
              : 'Network connection to exchange lost',
          })
        }
      } else {
        resolve({
          success: true,
          accountId: `EX-${Math.random().toString(36).slice(2, 10).toUpperCase()}`,
          connectedAt: new Date().toISOString(),
        })
      }
    }, latency)

    const timeoutTimer = setTimeout(() => {
      if (settled) return
      settle()
      reject(new ExchangeTimeoutError())
    }, TIMEOUT_MS)
  })
}

export class ExchangeTimeoutError extends Error {
  constructor() {
    super('Exchange API request timed out')
    this.name = 'ExchangeTimeoutError'
  }
}

export class ExchangeAbortedError extends Error {
  constructor() {
    super('Exchange API request was cancelled')
    this.name = 'ExchangeAbortedError'
  }
}
