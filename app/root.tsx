import { useEffect } from "react";
import { isRouteErrorResponse, Links, Meta, Outlet, Scripts, ScrollRestoration } from "react-router";

import type { Route } from "./+types/root";
import balooLatin from "./assets/fonts/baloo-2-latin-800-normal.woff2?url";
import { useLocale } from "./i18n/locale";
import "./styles/fonts.css";
import "./styles/tokens.css";
import "./styles/base.css";

declare global {
  interface Window {
    __nccReady?: boolean;
  }
}

/**
 * Runs before first paint: `html.js` enables the hidden start state of reveal
 * animations. If the app hasn't hydrated within 4s (slow network, JS error),
 * the class is removed so content is never stuck invisible.
 */
const JS_FLAG_SCRIPT =
  'document.documentElement.classList.add("js");setTimeout(function(){window.__nccReady||document.documentElement.classList.remove("js")},4000)';

export const links: Route.LinksFunction = () => [
  // Baloo 2 800 renders the logo and the hero headline: fetch it early.
  { rel: "preload", href: balooLatin, as: "font", type: "font/woff2", crossOrigin: "anonymous" },
  { rel: "icon", href: "/brand/favicon.png", type: "image/png", sizes: "64x64" },
  { rel: "apple-touch-icon", href: "/brand/logo-192.png" },
  { rel: "manifest", href: "/site.webmanifest" },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const locale = useLocale();
  return (
    <html lang={locale}>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#FBF6EA" />
        <meta name="format-detection" content="telephone=no" />
        <script dangerouslySetInnerHTML={{ __html: JS_FLAG_SCRIPT }} />
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  useEffect(() => {
    // Cancels the 4s safety net in JS_FLAG_SCRIPT.
    window.__nccReady = true;
  }, []);
  return <Outlet />;
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  let message = "Có lỗi xảy ra / Something went wrong";
  let details = "Vui lòng tải lại trang. / Please reload the page.";
  if (isRouteErrorResponse(error)) {
    message = error.status === 404 ? "404" : `${error.status}`;
    details = error.statusText || details;
  } else if (import.meta.env.DEV && error instanceof Error) {
    details = error.message;
  }
  return (
    <main className="wrap" style={{ padding: "120px 0", textAlign: "center" }}>
      <h1>{message}</h1>
      <p style={{ whiteSpace: "pre-wrap" }}>{details}</p>
      <p>
        <a href="/">← Nhà Có Cây</a>
      </p>
    </main>
  );
}
