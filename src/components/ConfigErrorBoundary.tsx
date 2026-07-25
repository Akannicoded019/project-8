import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle } from 'lucide-react';
import { supabaseConfigError } from '../lib/supabase';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export default class ConfigErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, message: supabaseConfigError ?? '' };
  }

  static getDerivedStateFromError(): State {
    return { hasError: true, message: supabaseConfigError ?? 'A configuration error occurred.' };
  }

  componentDidCatch(error: Error, _info: ErrorInfo) {
    console.error('Application error:', error);
  }

  render() {
    if (this.state.hasError || supabaseConfigError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-ink-50 px-4">
          <div className="max-w-md w-full bg-white rounded-xl shadow-lg border border-ink-100 p-6 sm:p-8 text-center">
            <div className="w-14 h-14 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertTriangle size={28} className="text-red-600" />
            </div>
            <h1 className="font-serif text-xl sm:text-2xl font-bold text-ink-900 mb-2">
              Configuration Error
            </h1>
            <p className="text-sm text-ink-600 mb-4">
              The app cannot start because required environment variables are missing.
            </p>
            <div className="bg-ink-50 rounded-lg p-3 text-left text-xs font-mono text-ink-700 break-words mb-4">
              {supabaseConfigError}
            </div>
            <p className="text-xs text-ink-400">
              Create a <code className="font-mono">.env</code> file in the project root with the variables listed above, then restart the dev server.
            </p>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
