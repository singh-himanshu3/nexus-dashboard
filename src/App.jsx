import MainPage from "./pages/MainPage";
import { DashboardProvider } from "./context/DashboardContext";
import { ThemeProvider } from "./context/ThemeContext";

const App = () => {
  return (
    <ThemeProvider>
      <DashboardProvider>
        <MainPage />
      </DashboardProvider>
    </ThemeProvider>
  );
};

export default App;