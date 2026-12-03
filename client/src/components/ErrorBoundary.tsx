import { Component, type ErrorInfo, type ReactNode } from "react";
import { t } from "../i18n";

interface State {
  failed: boolean;
}

/**
 * Last line of defence for a rendering bug: show a way back instead of a
 * blank panel. "Try again" remounts the app, which reloads the room.
 */
export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error("Study Squad crashed", error, info.componentStack);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="status-screen" role="alert">
        <div>{t.app.crashed}</div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => this.setState({ failed: false })}
        >
          {t.common.tryAgain}
        </button>
      </div>
    );
  }
}
