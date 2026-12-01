import { RouterProvider } from "react-router";
import { Analytics } from "@vercel/analytics/react";
import { router } from "./routes";
import { LanguageProvider } from "./context/LanguageContext";
import { AuthProvider } from "./context/AuthContext";
import { BookmarksProvider } from "./context/BookmarksContext";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { Toaster } from "./components/ui/sonner";

export default function App() {
  return (
    <LanguageProvider>
      <ErrorBoundary>
        <AuthProvider>
          <BookmarksProvider>
            <RouterProvider router={router} />
            <Toaster />
            <Analytics />
          </BookmarksProvider>
        </AuthProvider>
      </ErrorBoundary>
    </LanguageProvider>
  );
}
