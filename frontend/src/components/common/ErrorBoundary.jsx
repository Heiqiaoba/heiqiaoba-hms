import React from 'react';
import { FaExclamationTriangle } from 'react-icons/fa';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="hqb-min-h-screen hqb-flex hqb-items-center hqb-justify-center hqb-bg-gray-50 hqb-p-4">
          <div className="hqb-text-center hqb-max-w-md">
            <div className="hqb-bg-red-100 hqb-p-4 hqb-rounded-full hqb-inline-block">
              <FaExclamationTriangle className="hqb-h-12 hqb-w-12 hqb-text-red-600" />
            </div>
            <h1 className="hqb-text-2xl hqb-font-bold hqb-text-gray-900 hqb-mt-4">Something went wrong</h1>
            <p className="hqb-text-gray-600 hqb-mt-2">
              We're sorry, but something went wrong. Please try refreshing the page.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="hqb-mt-4 hqb-btn-primary"
            >
              Refresh Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;