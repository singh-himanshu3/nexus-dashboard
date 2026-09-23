import MainPage from "./pages/MainPage";
import ErrorBoundary from "./components/ErrorBoundary";
import { DashboardProvider } from "./context/DashboardContext";
import { ThemeProvider } from "./context/ThemeContext";

const App = () => {
  return (
    // Outermost boundary: without it, a crash in the providers or the dashboard
    // shell unmounts the whole tree and renders a blank page.
    <ErrorBoundary title="Dashboard Error">
      <ThemeProvider>
        <DashboardProvider>
          <MainPage />
        </DashboardProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
};

export default App;