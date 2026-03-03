# ChallengeHub — 5-Day Trading Challenge Dashboard

A Vue 3 + TypeScript application that displays a multi-day trading challenge with exchange account integration.

## How to Run Locally

```bash
npm install
npm run dev
```

Open http://localhost:5173 in your browser.

To type-check and build for production:

```bash
npm run build
```

## Project Structure

```
src/
├── types/index.ts                    # All TypeScript interfaces (discriminated unions for API responses)
├── services/exchangeApi.ts           # Mock exchange API (~30% failure rate, timeout simulation)
├── composables/
│   ├── useChallengeProgress.ts       # Core challenge state: day unlock logic, task toggling
│   ├── useExchangeConnection.ts      # Exchange connection: retry w/ backoff, circuit breaker
│   └── useTracking.ts                # Event tracking (console-based)
├── components/
│   ├── DayCard.vue                   # Expandable day with status indicators
│   ├── TaskItem.vue                  # Individual task with checkbox or exchange widget
│   ├── ExchangeConnection.vue        # Exchange connect/retry UI with all states
│   ├── ProgressBar.vue               # Overall progress display
│   └── NextActionBanner.vue          # CTA banner for active day / completion state
└── App.vue                           # Root layout wiring everything together
```

## Shortcuts & Trade-offs (given 90-minute cap)

- **No persistence** — Challenge state resets on page refresh. In production I'd persist to localStorage or a backend API and hydrate on mount.
- **No router** — Single-page dashboard doesn't need vue-router. In a real app each day might have its own detail route.
- **No external state library** — Composables with module-level `ref()` singletons are sufficient for this scope. Pinia would be warranted once state grows or needs DevTools inspection.
- **Accessibility** — Added ARIA roles, labels, live regions, and `aria-expanded` for screen readers, but did not do full a11y audit or keyboard trap testing.
- **No unit tests** — Given the time constraint, I focused on correct TypeScript types (strict mode, no `any`) and clean separation of concerns as a quality signal instead.

## Defensive Coding / Resilience

### Implemented

- **Retry with exponential backoff** — Each retry waits exponentially longer (1s → 2s → 4s → ... up to 16s max).
- **Circuit breaker** — After 3 consecutive exchange failures, retries are paused for 30 seconds. The UI informs the user and disables the retry button.
- **Discriminated union API responses** — The mock API returns typed success/failure responses, forcing the consumer to handle both paths.
- **User-visible error states** — Error messages, attempt counts, and loading spinners are shown inline. The retry button is disabled when the circuit is open.

### Production Extensions (not implemented)

- **Health-check polling** — When the circuit opens, silently poll a lightweight health endpoint and auto-recover when the exchange comes back.
- **Toast / notification system** — Surface errors as non-blocking toasts for tasks that aren't exchange-dependent.
- **Server-side state** — Move challenge progress to a backend so it survives page reloads and works across devices.
- **Optimistic UI with rollback** — Mark tasks complete instantly, then reconcile with the server response.
