import { Component } from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';
import Button from './ui/Button';

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught:', error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
    window.location.href = '/';
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background p-6">
          <div className="max-w-md w-full bg-card rounded-2xl border border-border p-8 text-center shadow-card">
            <div className="inline-flex p-3 rounded-xl bg-red-50 text-danger mb-4">
              <AlertCircle size={28} />
            </div>
            <h1 className="text-xl font-semibold text-text">Something went wrong</h1>
            <p className="mt-2 text-sm text-text-secondary">
              An unexpected error occurred. Please try refreshing the page.
            </p>
            <Button className="mt-6" icon={RefreshCw} onClick={this.handleReset}>
              Go to Dashboard
            </Button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
