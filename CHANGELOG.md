# Changelog

All notable changes to this project. Follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

---

## [Unreleased] — 2026-06-15

### Added (TODO-001: Single-Page TODO Application)

**App structure**
- React + Vite + TypeScript project scaffolded under `app/`
- Mantine v9 provider wired in `main.tsx` with liquid-glass design theme
- CSS design tokens in `src/styles/tokens.css` (color, radius, blur, shadow variables)
- 3-column layout: LeftPane (220px) + CenterPane (flex) + RightPane (280px), each in frosted-glass panels

**Domain layer** (`app/src/domain/`)
- `types.ts` — `Todo`, `Category`, `AppFilter`, `FilterState` interfaces
- `CategoryRepository.ts` — CRUD for categories with localStorage persistence; seeds `system-uncategorized`
- `TodoRepository.ts` — CRUD for todos with localStorage persistence
- `filterEngine.ts` — pure filter logic: status, priority, due-date (overdue/today/this-week), category, calendar-date

**State layer** (`app/src/hooks/`)
- `useAppStore.ts` — single hook combining repositories + filter state via `useState`; persists filter selections to localStorage on every change
- `AppStoreContext.tsx` — React Context wrapper (`AppStoreProvider`) that shares one store instance across all pane components; `useStore()` falls back to local instance when no provider is present (enables test isolation without mocking the context)

**UI components**
- `LeftPane/LeftPane.tsx` — category list with add/rename/delete (inline rename input, confirmation dialog for delete with migration notice), status radio group, priority select, due-date select; `role="list" aria-label="Categories"` on category list
- `CenterPane/CenterPane.tsx` — todo cards with checkbox/edit/delete; create and edit modals (`role="dialog" aria-modal="true"`); validation error with `role="alert"`; empty state variants ("No todos yet" / "No todos match current filters")
- `RightPane/CalendarWidget.tsx` — month grid (`<table role="grid">`, `<td role="gridcell">`); `data-testid="calendar-day-{YYYY-MM-DD}"` on each cell; dot markers for todos with due dates; `today` prop (injectable, defaults to system date) to prevent CI flakiness; clicking a date filters center pane; clicking same date deselects

**Tests**
- Unit: 53 tests across domain layer (CategoryRepository, TodoRepository, filterEngine, types)
- Integration: 77 tests across all UI components (LeftPane, CenterPane, CalendarWidget, useAppStore)
- E2E (Playwright): 28 tests across todo-crud, category management, filters, calendar
- Contract (Gherkin/Cucumber): 39 Gherkin scenarios scaffolded in `app/tests/features/`; step stubs in `app/tests/features/step-definitions/todo-app.steps.mjs`; `strict: false` while stubs pending Playwright wiring

**Shared infrastructure**
- `app/cucumber.json` — cucumber configuration for ESM step loading
- `Makefile` — `test-contract` target updated to use local `node_modules/.bin/cucumber-js`
- `.claude/state/karpathy-report.json` — Phase 5 audit score: 90/100 (PASS)

### Architecture decisions

- **No Zustand** — plain `useState` + React Context is sufficient for a single-page app with no async data fetching
- **AppStoreContext** solves cross-pane state sharing without introducing a global store library: 34 lines, zero dependencies beyond React
- **Injectable `today` prop** on CalendarWidget decouples rendering from the system clock, making calendar tests deterministic

---
