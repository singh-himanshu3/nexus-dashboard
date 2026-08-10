import { createContext, useContext } from "react";
import { useDashboard } from "../hooks/useDashboard";

const DashboardContext = createContext(null);

export function DashboardProvider({ children }) {
  // We use our existing custom hook to manage the state
  const dashboardState = useDashboard();

  return (
    <DashboardContext.Provider value={dashboardState}>
      {children}
    </DashboardContext.Provider>
  );
}

// Custom hook to consume the context easily
export function useDashboardContext() {
  const context = useContext(DashboardContext);
  if (!context) {
    throw new Error("useDashboardContext must be used within a DashboardProvider");
  }
  return context;
}
