import { DashboardContext } from "./contexts";
import { useDashboard } from "../hooks/useDashboard";

export function DashboardProvider({ children }) {
  // We use our existing custom hook to manage the state
  const dashboardState = useDashboard();

  return (
    <DashboardContext.Provider value={dashboardState}>
      {children}
    </DashboardContext.Provider>
  );
}
