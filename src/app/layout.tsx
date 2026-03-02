import type { Metadata } from "next";
import "./globals.css";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://miguelacm.es/tools/json-formatter";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "JSON Formatter & Validator — Free Online Tool",
    template: "%s | JSON Formatter",
  },
  description:
    "Format, validate and minify JSON instantly. Errors with exact line and column. Interactive tree view, sort keys, download. No sign-up, no ads, 100% in the browser.",
  keywords: [
    "json formatter",
    "json validator",
    "format json online",
    "json beautifier",
    "json minifier",
    "json parser online",
    "validar json",
    "formatear json",
    "json online gratis",
    "json tree view",
  ],
  authors: [{ name: "Miguel Ángel Colorado Marin", url: "https://miguelacm.es" }],
  creator: "Miguel Ángel Colorado Marin",
  openGraph: {
    title: "JSON Formatter & Validator — Free Online Tool",
    description:
      "Format, validate and minify JSON. Tree view, sort keys, download. No sign-up. By MACM.",
    url: SITE_URL,
    siteName: "JSON Formatter — MACM",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "JSON Formatter & Validator — Free Online Tool",
    description: "Format, validate and minify JSON instantly. No sign-up. By MACM · miguelacm.es",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="author" href="https://miguelacm.es" />
        <meta name="author" content="Miguel Ángel Colorado Marin" />
        <meta name="copyright" content="Miguel Ángel Colorado Marin — miguelacm.es" />
      </head>
      <body className="antialiased">
        {children}
        <footer className="pb-8 text-center text-xs text-text-muted/40">
          ⚡ by{" "}
          <a
            href="https://miguelacm.es"
            target="_blank"
            rel="noopener noreferrer"
            className="text-text-muted/60 transition-colors hover:text-text-muted underline-offset-2 hover:underline"
          >
            MACM · miguelacm.es
          </a>
          {" · "}
          <a
            href="https://github.com/m-a-c-m/JsonFormatter"
            target="_blank"
            rel="noopener noreferrer"
            className="text-text-muted/60 transition-colors hover:text-text-muted underline-offset-2 hover:underline"
          >
            Open source
          </a>
        </footer>
      </body>
    </html>
  );
}
