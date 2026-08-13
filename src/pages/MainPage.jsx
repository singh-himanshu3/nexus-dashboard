import { ResponsiveGridLayout, useContainerWidth } from "react-grid-layout";
import { motion } from "framer-motion";
import WidgetCard from "../components/WidgetCard";
import AddWidgetMenu from "../components/AddWidgetMenu";
import WidgetRenderer from "../components/WidgetRenderer";
import ErrorBoundary from "../components/ErrorBoundary";
import { useDashboardContext } from "../context/DashboardContext";
import { useTheme } from "../context/ThemeContext";
import { Moon, Sun, Plus, AlertTriangle } from "lucide-react";

function MainPage() {
  const { width, containerRef, mounted } = useContainerWidth({ initialWidth: 1200 });
  const { widgets, layouts, handleRemove, handleLayoutChange, resetLayout, persistError } = useDashboardContext();
  const { isDark, toggleTheme } = useTheme();

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 font-sans text-slate-900 dark:text-slate-100 transition-colors duration-200">
      {/* Header / Navbar */}
      <header className="sticky top-0 z-20 flex items-center justify-between bg-white/80 dark:bg-slate-950/80 backdrop-blur-md px-6 py-4 border-b border-slate-200 dark:border-slate-800 transition-colors duration-200">
        {/* Left side: App Name */}
        <div className="flex items-center">
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Nexus
          </h1>
        </div>

        {/* Right side: Reset, Theme, and Add Widget */}
        <div className="flex items-center gap-4">
          <button
            onClick={resetLayout}
            className="text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
          >
            Reset Layout
          </button>
          
          <button
            onClick={toggleTheme}
            className="p-2 rounded-full text-slate-500 dark:text-slate-400 hover:text-orange-500 dark:hover:text-orange-400 hover:bg-orange-50 dark:hover:bg-orange-900/20 transition-colors focus:outline-none focus:ring-2 focus:ring-orange-500/50"
            title="Toggle Dark Mode"
          >
            {isDark ? <Sun size={20} /> : <Moon size={20} />}
          </button>

          <AddWidgetMenu />
        </div>
      </header>

      {persistError && (
        <div className="mx-6 mt-4 flex items-center gap-2 rounded-lg border border-amber-300 dark:border-amber-500/40 bg-amber-50 dark:bg-amber-500/10 px-4 py-2 text-sm text-amber-800 dark:text-amber-300">
          <AlertTriangle size={16} />
          <span>{persistError}</span>
        </div>
      )}

      {/* Main Content Area */}
      <main className="p-6 max-w-7xl mx-auto" ref={containerRef}>
        {mounted && (
          <ResponsiveGridLayout
            className="layout"
            width={width}
            layouts={layouts}
            breakpoints={{ lg: 1200, md: 996, sm: 768, xs: 480, xxs: 0 }}
            cols={{ lg: 3, md: 3, sm: 2, xs: 1, xxs: 1 }}
            rowHeight={100}
            margin={[16, 16]}
            draggableHandle=".drag-handle"
            compactType="vertical"
            onLayoutChange={handleLayoutChange}
          >
            {widgets.map((widget) => (
              <div key={widget.instanceId}>
                <motion.div 
                  className="h-full"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ type: "spring", stiffness: 300, damping: 25 }}
                >
                  <WidgetCard
                    title={widget.title}
                    onRemove={() => handleRemove(widget.instanceId)}
                  >
                    <ErrorBoundary>
                      <WidgetRenderer widget={widget} />
                    </ErrorBoundary>
                  </WidgetCard>
                </motion.div>
              </div>
            ))}
            {/* The Dashed Placeholder Tile */}
            <div key="add-widget-placeholder" data-grid={{ w: 1, h: 2, isDraggable: false, isResizable: false }}>
              <button
                onClick={() => {
                  const trigger = document.getElementById("add-widget-btn");
                  if (!trigger) {
                    console.error("Add-widget trigger #add-widget-btn is missing from the DOM");
                    return;
                  }
                  trigger.click();
                }}
                className="w-full h-full flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-700 text-slate-400 dark:text-slate-500 hover:text-orange-600 dark:hover:text-orange-400 hover:border-orange-500 dark:hover:border-orange-500 bg-transparent transition-all cursor-pointer focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 dark:focus:ring-offset-slate-950"
              >
                <Plus size={24} className="mb-2" />
                <span className="text-sm font-semibold">Add Widget</span>
              </button>
            </div>
          </ResponsiveGridLayout>
        )}
      </main>
    </div>
  );
}

export default MainPage;