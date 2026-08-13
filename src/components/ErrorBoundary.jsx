import React from "react";
import { AlertCircle } from "lucide-react";

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, resetKey: 0 };
  }

  static getDerivedStateFromError(error) {
    // Update state so the next render will show the fallback UI.
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("ErrorBoundary caught an error", error, errorInfo);
    // Let the host app report the failure (analytics, logging service) instead
    // of the boundary being the end of the line for it.
    this.props.onError?.(error, errorInfo);
  }

  handleRetry = () => {
    // Clear the captured error and remount the subtree: keeping the same
    // children instances would immediately re-throw from the same bad state.
    this.setState((prev) => ({ hasError: false, error: null, resetKey: prev.resetKey + 1 }));
    this.props.onReset?.();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center justify-center h-full text-center p-4">
          <AlertCircle className="w-8 h-8 text-red-500 mb-2" />
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {this.props.title || "Widget Error"}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {this.state.error?.message || "Something went wrong."}
          </p>
          <button
            onClick={this.handleRetry}
            className="mt-3 px-3 py-1 text-xs font-medium text-white bg-slate-900 dark:bg-blue-600 rounded-md hover:bg-slate-800 dark:hover:bg-blue-500 transition-colors"
          >
            Try Again
          </button>
        </div>
      );
    }

    return <React.Fragment key={this.state.resetKey}>{this.props.children}</React.Fragment>;
  }
}
