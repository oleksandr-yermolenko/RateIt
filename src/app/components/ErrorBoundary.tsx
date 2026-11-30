import { Component, type ErrorInfo, type ReactNode } from "react";
import { useRouteError } from "react-router";
import { AlertTriangle, Home, RotateCcw } from "lucide-react";
import { Button } from "./ui/button";
import { useLanguage } from "../context/LanguageContext";

export function isChunkLoadError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  const message = `${error.name} ${error.message}`.toLowerCase();
  return (
    message.includes("chunkloaderror") ||
    message.includes("loading chunk") ||
    message.includes("failed to fetch dynamically imported module") ||
    message.includes("importing a module script failed")
  );
}

function ErrorFallbackView({
  error,
  onReset,
}: {
  error: unknown;
  onReset?: () => void;
}) {
  const { t } = useLanguage();
  const isChunk = isChunkLoadError(error);

  const handleReload = () => {
    window.location.reload();
  };

  const handleGoHome = () => {
    onReset?.();
    window.location.assign("/");
  };

  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center px-4 py-16 text-center bg-black text-white">
      <div className="max-w-md w-full bg-zinc-900/50 border border-zinc-800 rounded-2xl p-8 space-y-6">
        <div className="size-12 mx-auto rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center">
          <AlertTriangle className="size-6 text-red-400" />
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl font-light text-white tracking-tight">
            {t("error.title")}
          </h1>
          <p className="text-sm text-zinc-400 font-light leading-relaxed">
            {isChunk ? t("error.chunkSubtitle") : t("error.subtitle")}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Button
            type="button"
            onClick={handleReload}
            className="bg-white text-black hover:bg-zinc-200 font-light h-10 px-5 rounded-lg"
          >
            <RotateCcw className="size-4 mr-2" />
            {t("error.reload")}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={handleGoHome}
            className="border-zinc-800 text-zinc-300 hover:text-white hover:bg-zinc-800 font-light h-10 px-5 rounded-lg"
          >
            <Home className="size-4 mr-2" />
            {t("common.goHome")}
          </Button>
        </div>
      </div>
    </div>
  );
}

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  error: Error | null;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Uncaught application error:", error, info);
  }

  private handleReset = () => {
    this.setState({ error: null });
  };

  render() {
    if (this.state.error) {
      return <ErrorFallbackView error={this.state.error} onReset={this.handleReset} />;
    }
    return this.props.children;
  }
}

export function RouteErrorFallback() {
  const error = useRouteError();
  return <ErrorFallbackView error={error} />;
}
