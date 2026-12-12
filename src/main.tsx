import { Component, type ErrorInfo, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

interface ErrorBoundaryState {
  error: Error | null;
}

class AppErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Loadout runtime error:', error, info);
  }

  render() {
    if (this.state.error) {
      return (
        <div
          style={{
            minHeight: '100vh',
            background: '#f6efe2',
            color: '#1d1a16',
            display: 'grid',
            placeItems: 'center',
            padding: '24px',
            fontFamily: 'system-ui, sans-serif',
          }}
        >
          <div
            style={{
              maxWidth: '520px',
              background: '#fffaf0',
              border: '2px solid #1d1a16',
              borderRadius: '10px',
              padding: '24px',
              boxShadow: '4px 4px 0 #1d1a16',
            }}
          >
            <h1 style={{ marginTop: 0, fontSize: '22px' }}>Something went wrong loading Loadout</h1>
            <p style={{ color: '#6b6358', fontSize: '14px' }}>{this.state.error.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              style={{
                background: '#f2b632',
                border: '2px solid #1d1a16',
                borderRadius: '6px',
                padding: '8px 14px',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              Reload page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

createRoot(document.getElementById('root')!).render(
  <AppErrorBoundary>
    <App />
  </AppErrorBoundary>,
);
