# Nexus Dashboard

A responsive React dashboard that lets users arrange and configure independent widgets for weather, cryptocurrency prices, GitHub activity, tasks, and technology news. Layout and widget state are stored locally in the browser.

## Features

- Drag-and-drop responsive grid powered by `react-grid-layout`
- Widget creation, removal, layout reset, and shortest-column placement
- Versioned local-storage persistence for layouts and widget instances
- Light and dark themes with persisted preference
- Per-widget error boundaries and reusable loading/error handling
- Debounced weather, cryptocurrency, and GitHub searches
- Local task management and Hacker News headlines

## Tech Stack

- React 19 and Vite
- Tailwind CSS
- react-grid-layout and Framer Motion
- Open-Meteo, Binance, GitHub, and Hacker News APIs

## Architecture

```text
App.jsx
├── ThemeContext
├── DashboardContext
│   └── useDashboard        widget and layout state
└── MainPage
    └── responsive grid
        └── WidgetCard
            └── ErrorBoundary
                └── WidgetRenderer
                    ├── WeatherWidget
                    ├── CryptoWidget
                    ├── GithubWidget
                    ├── TasksWidget
                    └── NewsWidget
```

The dashboard hook owns widget CRUD, responsive layouts, schema-versioned persistence, and reset behavior. `WidgetRenderer` maps widget type identifiers to implementations, while each network-backed widget uses the shared `useApi` hook for loading, errors, and refetching.

## Getting Started

### Prerequisites

- Node.js 18+
- npm

```bash
git clone https://github.com/singh-himanshu3/nexus-dashboard.git
cd nexus-dashboard
npm install
npm run dev
```

No API keys are required for the current integrations.

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run ESLint |

## Project Structure

```text
src/
├── components/    grid cards, widget selection, error boundary
├── constants/     widget definitions and initial layouts
├── context/       dashboard and theme providers
├── hooks/         dashboard state, API requests, debounce
├── pages/         main dashboard composition
└── widgets/       weather, crypto, GitHub, tasks, and news
```

## Current Limitations

- Data and settings are browser-local and do not sync across devices
- Public APIs may enforce rate limits or availability restrictions
- No automated test suite is included
- A Vercel rewrite configuration is present, but no live deployment URL is published in the repository metadata

## License

Licensed under the [MIT License](LICENSE).
