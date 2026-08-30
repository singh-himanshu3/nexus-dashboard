---
name: testing-nexus-dashboard
description: How to run, test and UI-verify the Nexus widget dashboard (React 19 + Vite 8 + Tailwind 4 + react-grid-layout), including the Node version gotcha, Vitest commands, and exact UI paths for widget/theme/layout flows.
---

# Testing the Nexus dashboard

## Node version gotcha (most common blocker)
System Node (e.g. 20.x) is too old for Vite 8's rolldown native binding — `npm install`,
`vite`, and `vitest` fail with `Cannot find native binding`. Always run:

```bash
source ~/.nvm/nvm.sh && nvm use 22.12.0
```

If `node_modules` was installed under the older Node, `rm -rf node_modules && npm install`.
Clean installs may omit an optional binary; if `vite build` still fails, run
`npm install --no-save @rolldown/binding-linux-x64-gnu@<matching-version>`.

## Commands
- Dev server: `npm run dev` → http://localhost:5173/
- Unit tests: `npm test` (vitest run), watch: `npm run test:watch`
- Coverage: `npm run coverage`
- Build: `npm run build`
- Lint: `npm run lint` — NOTE: on this repo `eslint .` currently exits 1 with 3 pre-existing
  errors (`react-refresh/only-export-components` in `src/context/*Context.jsx`,
  `react-hooks/use-memo` in `src/hooks/useApi.js`). Verify against the base commit (e.g. via
  `git worktree add /tmp/base-wt <base-sha>` + symlinked node_modules) before blaming a PR.

## UI paths for manual verification
Header (top right): `Reset Layout` text button, theme toggle icon button
(`title="Toggle Dark Mode"`, moon in light / sun in dark), orange `Add Widget` button
(`id="add-widget-btn"`). Add-widget dropdown lists: Weather, GitHub Pulse, Task Master,
Crypto Ticker, Tech News. A dashed "Add Widget" placeholder tile also lives in the grid and
just proxies a click to `#add-widget-btn`.

Each widget card: `.drag-handle` header (drag from here — react-grid-layout uses
`draggableHandle=".drag-handle"`), plus an X button (`title="Remove widget"`). Resize handle is
the bottom-right corner of the card. For real drags use `left_mouse_down` (no coordinate — move
first with `mouse_move`), several intermediate `mouse_move`s, screenshot mid-drag, then
`left_mouse_up`.

Persistence: `localStorage` keys `dashboard_widgets` / `dashboard_layouts` (schema `version: 3`),
`dashboard_theme` (`"dark"|"light"`), and per-widget tasks under `tasks-<instanceId>`.
For a clean starting state, `localStorage.clear()` + reload BEFORE starting the recording, or
click `Reset Layout` (which clears the widget/layout keys but not `tasks-*`).

Tasks widget: input placeholder "Add a task...", Enter submits; footer reads
"N completed today" — a good numeric assertion when toggling a checkbox.
Gotcha: the per-task delete (trash) button has `opacity-0 group-hover/item:opacity-100` and in
practice stays invisible (computed opacity 0) even while hovering the row; it is still clickable.
Locate it via `getBoundingClientRect()` on `button[title="Delete task"]` and remember the browser
viewport is in CSS px (e.g. 1600 wide) while the computer-use tool coordinates are scaled to 1024 —
multiply CSS coords by (1024 / window.innerWidth) and add the browser chrome offset (~57 px).

## API-backed widgets
Weather (open-meteo), GitHub Pulse (api.github.com), Tech News (HN), Crypto Ticker all hit real
public APIs. In sandboxed environments some fail; the app renders graceful inline messages
("Failed to fetch", "Failed to fetch data") rather than crashing — that is an acceptable result.
GitHub may start working and later show an error due to unauthenticated rate limiting.

## Devin Secrets Needed
None — no auth or API keys are required to run or test this app.
