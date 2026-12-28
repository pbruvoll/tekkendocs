import {
  data,
  Links,
  type LinksFunction,
  type LoaderFunctionArgs,
  Meta,
  type MetaFunction,
  Outlet,
  Scripts,
  ScrollRestoration,
  type ShouldRevalidateFunction,
  useRouteError,
} from 'react-router';
//import { captureRemixErrorBoundaryError } from '@sentry/remix'
import { ChristmasThemeScript } from './features/christmasTheme/ChristmasThemeScript';
import { noStoreServerErrors } from './features/errorResponses/noStoreServerErrors';
import { HeadingFontPreviewScript } from './features/headingFontPreview/HeadingFontPreviewScript';
import { withHttpsFromProxy } from './features/pageUrl/withHttpsFromProxy';
import tailwindStyleSheetUrl from './tailwind.css?url';
import { getCacheControlHeaders } from './utils/headerUtils';
import { defaultDescription } from './utils/seoUtils';

export const links: LinksFunction = () => {
  return [{ rel: 'stylesheet', href: tailwindStyleSheetUrl }].filter(Boolean);
};

export const headers = () => getCacheControlHeaders({ seconds: 60 * 5 });

export const middleware = [noStoreServerErrors];

export const meta: MetaFunction = () => [
  {
    title: 'TekkenDocs | Frame data for Tekken',
  },
  {
    name: 'description',
    content: defaultDescription,
  },
];

export type LoaderData = {
  url: string;
};
export const loader = async ({ url, request }: LoaderFunctionArgs) => {
  // Use the normalized `url` arg (not `request.url`), which with
  // `v8_passThroughRequests` strips React Router's `.data` suffix so the
  // SEO tags built from this in seoUtils get the real page URL.
  return data({
    url: withHttpsFromProxy(url, request).href,
  });
};

export const shouldRevalidate: ShouldRevalidateFunction = () => {
  return false;
};

export const ErrorBoundary = () => {
  const error = useRouteError();
  return (
    <div>
      <h1>Something went wrong</h1>
      {error instanceof Error && <p>{error.message}</p>}
    </div>
  );
};

export default function App() {
  return (
    // the heading font preview and Christmas theme scripts set attributes on <html> before hydration
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <HeadingFontPreviewScript />
        <ChristmasThemeScript />
        <meta name="viewport" content="width=device-width,initial-scale=1" />
        <meta name="theme-color" content="#000000" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black" />
        <link
          rel="icon"
          type="image/png"
          sizes="32x32"
          href="/favicon-32x32.png?v=2"
        />
        <link
          rel="icon"
          type="image/png"
          sizes="16x16"
          href="/favicon-16x16.png?v=2"
        />
        <link rel="icon" sizes="512x512" href="/logo-512.png" />
        <link rel="icon" sizes="256x256" href="/logo-256.png" />
        <link rel="icon" sizes="128x128" href="/logo-128.png" />
        <link rel="shortcut" href="/logo-128.png" />
        <link rel="apple-touch-icon" href="logo-256.png" />

        <link
          rel="apple-touch-icon"
          sizes="180x180"
          href="/apple-touch-icon.png"
        />

        <link rel="manifest" href="/site.webmanifest" />
        <link rel="mask-icon" href="/safari-pinned-tab.svg" color="#5bbad5" />
        <meta name="msapplication-TileColor" content="#ffca16" />
        <meta name="theme-color" content="#ffca16" />

        <Meta />
        <Links />
      </head>
      <body>
        <div className="relative z-0 min-h-dvh">
          <Outlet />
        </div>
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}
