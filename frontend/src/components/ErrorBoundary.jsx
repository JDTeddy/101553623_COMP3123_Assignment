import { Component } from "react";

export default class ErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error) {
    console.error("Unexpected UI error:", error);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <section className="card narrow center" role="alert">
        <h1>Something went wrong</h1>
        <p className="muted">An unexpected error occurred. Please reload the page and try again.</p>
        <button type="button" className="btn btn-primary" onClick={() => window.location.assign("/")}>Reload the app</button>
      </section>
    );
  }
}