<p align="center">
  <h1 align="center">Nexus Dashboard</h1>
  <p align="center">
    A fully responsive, drag-and-drop widget dashboard built with React 19 and Vite.
    <br />
    Customize your personal command center with live weather, crypto tickers, GitHub activity, task management, and tech news — all persisted locally in your browser.
  </p>
</p>

<p align="center">
  <a href="#features">Features</a> &bull;
  <a href="#tech-stack">Tech Stack</a> &bull;
  <a href="#getting-started">Getting Started</a> &bull;
  <a href="#project-structure">Project Structure</a> &bull;
  <a href="#architecture">Architecture</a> &bull;
  <a href="#contributing">Contributing</a> &bull;
  <a href="#license">License</a>
</p>

---

## Features

- **Drag & Drop Grid** — Rearrange widgets freely using `react-grid-layout`. Positions are persisted across sessions.
- **Responsive Breakpoints** — Automatically adapts from 3-column desktop to 2-column tablet to 1-column mobile layouts.
- **Smart Widget Placement** — New widgets are placed using a shortest-column algorithm, preventing overlaps and gaps.
- **Dark / Light Theme** — Toggle between themes with system-preference detection on first visit. Powered by Tailwind CSS `dark:` classes.
- **Local Persistence** — All widget state and layout positions are saved to `localStorage` with schema versioning to prevent data corruption on updates.
- **Error Boundaries** — Individual widget crashes are caught and isolated, keeping the rest of the dashboard operational.
- **Smooth Animations** — Widget entrance animations powered by Framer Motion.
- **Factory Reset** — One-click reset to restore the default widget layout.

### Available Widgets

| Widget | Description |
|--------|-------------|
| **Weather** | Displays current weather conditions with location-based data |
| **Crypto Ticker** | Live cryptocurrency price tracking with charts |
| **GitHub Pulse** | GitHub activity feed and repository stats |
| **Task Master** | Personal task and todo management with local persistence |
| **Tech News** | Curated technology news headlines |

---

## Tech Stack

| Category | Technology |
|----------|-----------|
| **Framework** | [React 19](https://react.dev/) |
| **Build Tool** | [Vite 8](https://vite.dev/) |
| **Styling** | [Tailwind CSS 4](https://tailwindcss.com/) |
| **Grid System** | [react-grid-layout](https://github.com/react-grid-layout/react-grid-layout) |
| **Animations** | [Framer Motion](https://motion.dev/) |
| **Icons** | [Lucide React](https://lucide.dev/) |
| **Date Utilities** | [date-fns](https://date-fns.org/) |
| **Routing** | [React Router v7](https://reactrouter.com/) |
| **Deployment** | [Vercel](https://vercel.com/) |

---

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) v18 or higher
- npm (comes with Node.js)

### Installation

```bash
# Clone the repository
git clone https://github.com/<your-username>/nexus-dashboard.git
cd nexus-dashboard

# Install dependencies
npm install

# Start the development server
npm run dev
```

The app will be available at `http://localhost:5173`.

### Build for Production

```bash
npm run build
npm run preview  # Preview the production build locally
```

---

## Project Structure

```
src/
├── main.jsx                    # App entry point (StrictMode, BrowserRouter)
├── App.jsx                     # Root component — assembles global providers
├── index.css                   # Global styles and Tailwind directives
│
├── context/                    # React Context providers for global state
│   ├── ThemeContext.jsx         # Dark/light theme state + localStorage sync
│   └── DashboardContext.jsx     # Wrapper that exposes useDashboard hook via Context
│
├── hooks/                      # Custom React hooks (business logic)
│   ├── useDashboard.js          # Core dashboard state: widgets, layouts, CRUD actions
│   ├── useApi.js                # Generic data-fetching hook with loading/error states
│   ├── useDebounce.js           # Debounce utility hook
│   ├── usePersistentState.js    # useState mirrored into localStorage as JSON
│   └── useWidgetSearch.js       # Persisted + debounced search term for API widgets
│
├── utils/                      # Framework-agnostic helpers
│   ├── storage.js               # Defensive localStorage access + schema versioning
│   ├── fetchJson.js             # fetch + status/error handling + JSON parsing
│   └── layout.js                # Breakpoint layout mapping, shortest-column search
│
├── pages/
│   └── MainPage.jsx             # Main dashboard page (navbar + grid layout)
│
├── components/                 # Reusable UI components
│   ├── WidgetRenderer.jsx       # Switchboard — maps widget type strings to components
│   ├── WidgetCard.jsx           # Card wrapper (drag handle, title bar, close button)
│   ├── ErrorBoundary.jsx        # Catches widget render errors without crashing the app
│   ├── AddWidgetMenu.jsx        # Dropdown menu to add new widgets
│   └── widget/                  # Shared widget chrome
│       ├── WidgetSearchBar.jsx   # Search input + refresh button
│       ├── RefreshButton.jsx     # Refresh icon button with spinner state
│       └── WidgetState.jsx       # Loading skeleton / error / content switch
│
├── widgets/                    # Individual widget implementations
│   ├── WeatherWidget.jsx
│   ├── CryptoWidget.jsx
│   ├── GithubWidget.jsx
│   ├── TasksWidget.jsx
│   └── NewsWidget.jsx
│
└── constants/
    ├── widgets.jsx              # Widget type definitions, factory function, initial layouts
    ├── grid.js                  # Grid breakpoints and column counts
    └── styles.js                # Tailwind class strings shared across widgets
```

---

## Architecture

The app follows a clean **separation of concerns** with three distinct layers:

```mermaid
graph TD
    subgraph Entry["Entry Layer"]
        A["main.jsx"] --> B["App.jsx (Providers)"]
    end

    subgraph State["State Layer"]
        C["ThemeContext"] <--> D["localStorage (theme)"]
        E["DashboardContext"] <--> F["useDashboard"]
        F --> G["localStorage (widgets + layouts)"]
        F --> H["Schema Versioning"]
    end

    subgraph UI["UI Layer"]
        I["MainPage"] --> J["ResponsiveGridLayout"]
        J --> K["WidgetCard"]
        K --> L["ErrorBoundary"]
        L --> M["WidgetRenderer"]
        M --> N["WeatherWidget"]
        M --> O["CryptoWidget"]
        M --> P["GithubWidget"]
        M --> Q["TasksWidget"]
        M --> R["NewsWidget"]
    end

    Entry --> State
    State --> UI
```

### Key Design Patterns

| Pattern | Where | Why |
|---------|-------|-----|
| **Smart Hook, Dumb Component** | `useDashboard.js` / `MainPage.jsx` | All business logic lives in the hook; the page only renders |
| **Switchboard Pattern** | `WidgetRenderer.jsx` | Maps type strings to components via a lookup table — adding a widget requires editing one line |
| **Defensive localStorage** | `utils/storage.js` | `try/catch` + schema versioning + fallback defaults prevents crashes from corrupted or outdated data |
| **Provider Pattern** | `ThemeContext.jsx`, `DashboardContext.jsx` | Global state shared via React Context without prop drilling |
| **Error Boundaries** | `ErrorBoundary.jsx` | Individual widget crashes are isolated — the rest of the dashboard keeps working |
| **Shortest Column Algorithm** | `findShortestColumn()` | New widgets are placed in the column with the least content, preventing layout gaps |
| **Shared Widget Chrome** | `components/widget/`, `useWidgetSearch` | Search bar, refresh button and loading/error states live in one place instead of being copied per widget |

---

## Adding a New Widget

Adding a new widget requires only **3 steps**:

1. **Create the widget component** in `src/widgets/`:
   ```jsx
   // src/widgets/CalendarWidget.jsx
   export default function CalendarWidget({ widget }) {
     return <div>My Calendar</div>;
   }
   ```

2. **Register it in the switchboard** in `src/components/WidgetRenderer.jsx`:
   ```javascript
   import CalendarWidget from "../widgets/CalendarWidget";

   const WIDGET_MAP = {
     // ... existing widgets
     calendar: CalendarWidget,
   };
   ```

3. **Add the type definition** in `src/constants/widgets.jsx`:
   ```javascript
   {
     type: "calendar",
     title: "Calendar",
     icon: <Calendar size={18} />,
     defaultSize: { w: 1, h: 2 },
   }
   ```

The widget will automatically appear in the Add Widget menu.

---

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start the Vite development server with HMR |
| `npm run build` | Build for production |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint to check for code issues |

---

## Contributing

Contributions are welcome. Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'feat: add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Commit Convention

This project follows [Conventional Commits](https://www.conventionalcommits.org/):

- `feat:` — A new feature
- `fix:` — A bug fix
- `docs:` — Documentation changes
- `style:` — Code style changes (formatting, no logic change)
- `refactor:` — Code refactoring (no feature or bug fix)
- `perf:` — Performance improvements
- `test:` — Adding or updating tests

---

## License

This project is licensed under the [MIT License](LICENSE).

---

<p align="center">
  Built with React, Vite, and Tailwind CSS
</p>
