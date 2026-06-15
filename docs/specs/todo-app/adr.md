# ADR-001 — Front-End Dependency Stack for TODO-001

## 1. Title
Front-end dependency choices for the Single-Page TODO Application

## 2. Context
TODO-001 is a new browser-only SPA with no back-end. The project.config.yaml requires an ADR for every new dependency. This ADR covers the full initial dependency set.

## 3. Goals / Non-goals
**Goals:**
- SPA with no server-side rendering required
- Fast local dev iteration
- Type-safe throughout
- Tests runnable in CI without a browser (unit/domain) and with a browser (e2e)
- Apple Liquid Glass visual style via CSS vars

**Non-goals:**
- SSR / SEO
- Back-end API
- Authentication
- Mobile native

## 4. Proposal

| Dependency | Version | Role |
|---|---|---|
| react | ^18 | UI rendering |
| react-dom | ^18 | DOM renderer |
| typescript | ^5 | Type safety |
| vite | ^5 | Build + dev server |
| @mantine/core | ^7 | Component library (Modal, Notifications, DatePicker) |
| @mantine/hooks | ^7 | Utility hooks |
| @mantine/dates | ^7 | Calendar / DatePicker |
| @mantine/notifications | ^7 | Toast notifications |
| dayjs | ^1 | Date manipulation (Mantine peer dep) |
| @tabler/icons-react | ^3 | Icon set |
| vitest | ^1 | Unit + component test runner |
| @testing-library/react | ^14 | Component test utilities |
| @testing-library/user-event | ^14 | User interaction simulation |
| @vitest/coverage-v8 | ^1 | Code coverage |
| playwright | ^1 | E2E browser tests |
| @playwright/test | ^1 | Playwright test runner |
| @cucumber/cucumber | ^10 | BDD step runner |
| @cucumber/html-formatter | ^21 | BDD report |
| jsdom | ^24 | DOM environment for Vitest |

## 5. Alternatives Considered

| Alternative | Why rejected |
|---|---|
| Next.js | SSR overhead unnecessary for a static SPA |
| shadcn/ui | Requires Radix + more setup; Mantine provides Calendar out of the box |
| Jest | Vitest is faster, native ESM, same API |
| Cypress | Playwright is faster in CI, better multi-browser |
| MobX / Redux | Single `useAppStore` hook is sufficient for this scope |

## 6. Trade-offs and Risks

- Mantine v7 ships with its own CSS-in-JS (emotion). We use `@mantine/core/styles.css` import only; our glass tokens use native CSS vars. No conflict expected.
- `@mantine/dates` requires dayjs. dayjs adds ~7 KB gzip — acceptable.
- Cucumber + Vitest run in separate processes. Step file imports must not mix environments.

## 7. Impact

**FinOps:** No cloud cost. Static SPA, no runtime infra.
**SRE:** No deployment infra in this ADR scope. Failure mode: localStorage quota exceeded (handled by try/catch in repos).
**Security:** No auth, no network calls in scope. XSS risk is low (no user-generated HTML rendered as HTML).
**Team:** Single-agent implementation. No cross-team coordination.

## 8. Decision

APPROVED — proceed with the dependency set above.

## 9. Next Steps

- Scaffold `/app` with Vite + React + TypeScript template
- Install all listed dependencies
- Copy tokens.css and GlassPanel.tsx from docs/design/system/ into app/src/
- Override Makefile targets for npm scripts
