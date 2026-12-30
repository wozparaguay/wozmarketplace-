import React from 'react';

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  State
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: unknown): State {
    const message =
      error instanceof Error
        ? error.message
        : typeof error === 'string'
        ? error
        : 'Error inesperado al cargar la aplicación.';
    return { hasError: true, errorMessage: message };
  }

  componentDidCatch(error: unknown, info: React.ErrorInfo) {
    console.error('AppErrorBoundary caught:', error, info?.componentStack);
  }

  handleReload = () => {
    try {
      window.location.reload();
    } catch {
      this.setState({ hasError: false, errorMessage: '' });
    }
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6 text-center">
          <div className="max-w-md w-full border border-gray-200 rounded-2xl p-6 bg-white">
            <h1 className="text-xl font-bold text-[#080B14] mb-2">
              No se pudo mostrar la vista
            </h1>
            <p className="text-sm text-gray-600 mb-5">
              Ocurrió un problema temporal al cargar Woz Marketplace.
            </p>
            {this.state.errorMessage && (
              <p className="text-xs text-gray-500 bg-gray-50 border border-gray-200 rounded-lg p-3 mb-5 break-words text-left font-mono">
                {this.state.errorMessage}
              </p>
            )}
            <button
              type="button"
              onClick={this.handleReload}
              className="inline-flex items-center justify-center bg-[#00C923] hover:bg-[#00b01e] text-white font-semibold px-6 py-2.5 rounded-full text-sm transition-colors"
            >
              Recargar
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export function RouteErrorFallback() {
  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6 text-center">
      <div className="max-w-md w-full border border-gray-200 rounded-2xl p-6 bg-white">
        <h1 className="text-xl font-bold text-[#080B14] mb-2">
          Woz Marketplace
        </h1>
        <p className="text-sm text-gray-600 mb-5">
          Hubo un problema al cargar esta página.
        </p>
        <a
          href="/wozmarketplace-/"
          className="inline-flex items-center justify-center bg-[#00C923] hover:bg-[#00b01e] text-white font-semibold px-6 py-2.5 rounded-full text-sm transition-colors"
        >
          Volver al inicio
        </a>
      </div>
    </div>
  );
}
