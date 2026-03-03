import type { TrackingEvent } from '../types'

export function useTracking() {
  function track(event: TrackingEvent): void {
    const timestamp = new Date().toISOString()

    if ('payload' in event) {
      console.log(`[Track] ${timestamp} — ${event.name}`, event.payload)
    } else {
      console.log(`[Track] ${timestamp} — ${event.name}`)
    }
  }

  return { track }
}
