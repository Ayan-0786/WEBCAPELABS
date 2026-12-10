import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    let friendly = 'An unexpected error occurred while loading this view.';
    if (error?.message?.includes('Quota exceeded')) {
      friendly =
        'Daily database quota has been reached. Quotas reset at midnight Pacific time.';
    } else if (error?.message?.includes('Missing or insufficient permissions')) {
      friendly =
        'You do not have permission to access this resource. Please verify your signed-in account.';
    }
    return { hasError: true, message: friendly };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('Application ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-white flex items-center justify-center px-6 py-16">
          <div className="max-w-md w-full border border-zinc-200 rounded-xl p-8 bg-zinc-50">
            <h1 className="text-xl font-semibold text-zinc-950 tracking-tight">
              Something went wrong
            </h1>
            <p className="mt-3 text-sm text-zinc-600 leading-relaxed">
              {this.state.message}
            </p>
            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="px-4 py-2 text-sm font-medium text-white bg-zinc-950 hover:bg-zinc-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                Reload Page
              </button>
              <a
                href="/"
                className="px-4 py-2 text-sm font-medium text-zinc-700 hover:text-zinc-950 transition-colors whitespace-nowrap shrink-0"
              >
                Return Home
              </a>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
