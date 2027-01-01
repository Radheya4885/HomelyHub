import React from "react";
import { Link } from "react-router-dom";

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: "" };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      message: error?.message || "Something went wrong while rendering this page.",
    };
  }

  componentDidCatch(error, info) {
    console.error("HomelyHub ErrorBoundary:", error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="hh-page hh-empty" style={{ paddingTop: 90 }}>
          <h2>Something went wrong</h2>
          <p>{this.state.message}</p>
          <div style={{ display: "flex", gap: 10, marginTop: 12 }}>
            <button
              type="button"
              className="hh-btn-primary"
              onClick={() => window.location.reload()}
            >
              Reload page
            </button>
            <a href="/" className="hh-btn-ghost">
              Back home
            </a>
          </div>
        </main>
      );
    }
    return this.props.children;
  }
}

export default ErrorBoundary;
