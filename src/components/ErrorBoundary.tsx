import React, { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'დაფიქსირდა მოულოდნელი შეცდომა.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#050816] text-[#F5F7FF] flex items-center justify-center px-4">
          <div className="max-w-md w-full astro-surface p-6 text-center space-y-4">
            <h1 className="text-xl font-bold">გვერდის ჩატვირთვის შეცდომა</h1>
            <p className="text-sm text-[#A4AEC4]">
              სამწუხაროდ, აპლიკაციაში ტექნიკური შეფერხება დაფიქსირდა. სცადეთ გვერდის განახლება.
            </p>
            <button
              type="button"
              onClick={() => window.location.assign('/')}
              className="inline-flex items-center justify-center px-5 py-2.5 rounded-[6px] bg-[#3478F6] hover:bg-[#2968dc] text-white text-sm font-medium transition-colors cursor-pointer"
            >
              მთავარზე დაბრუნება
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
