import type { Metadata } from "next";
import JsonFormatter from "@/components/JsonFormatter";
import { MdDataObject } from "react-icons/md";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://miguelacm.es/tools/json-formatter";
const EMBED_URL =
  process.env.NEXT_PUBLIC_EMBED_URL || "https://miguelacm.es/embed/json-formatter";

export const metadata: Metadata = {
  title: "JSON Formatter & Validator — Free Online Tool",
  description:
    "Format, validate and minify JSON instantly. Errors with exact line and column. Interactive tree view, sort keys, download. No sign-up.",
  alternates: {
    canonical: SITE_URL,
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "JSON Formatter & Validator — Free Online Tool",
  url: SITE_URL,
  description:
    "Format, validate and minify JSON instantly. Errors with exact line and column. Interactive tree view, sort keys, download. No sign-up, no ads, 100% in the browser.",
  applicationCategory: "UtilityApplication",
  operatingSystem: "Web",
  inLanguage: "en-US",
  offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
  author: {
    "@type": "Person",
    name: "Miguel Ángel Colorado Marin",
    url: "https://miguelacm.es",
  },
  featureList: [
    "Real-time JSON validation with exact line and column",
    "Pretty-print formatting with 2 spaces, 4 spaces or tab",
    "Compact minification in a single line",
    "Sort keys: alphabetically sorts all keys recursively",
    "Interactive collapsible tree view",
    "Pure JS syntax highlighting with zero external dependencies",
    "Stats panel: objects, arrays, keys, depth, size",
    "Escape/Unescape of JSON embedded in strings",
    "Copy input and output with visual confirmation",
    "Download result as .json file",
  ],
};

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <main className="min-h-screen px-4 py-12">
        <div className="mx-auto max-w-5xl">
          {/* Header */}
          <div className="mb-10 text-center">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-4 py-1.5 text-sm text-primary">
              <MdDataObject className="text-base" />
              Free tool · Open source
            </div>
            <h1 className="mb-3 text-4xl font-bold text-white md:text-5xl">
              JSON Formatter & Validator
            </h1>
            <p className="mb-2 text-lg text-text-muted">
              Format, validate and minify JSON. Tree view, sort keys, errors with exact line. No sign-up, no server.
            </p>
            <p className="text-sm text-text-muted/60">
              By{" "}
              <a
                href="https://miguelacm.es"
                target="_blank"
                rel="noopener noreferrer"
                className="gradient-text font-medium hover:opacity-80 transition-opacity"
              >
                MACM
              </a>{" "}
              · No sign-up · No ads · 100% in the browser
            </p>
          </div>

          {/* Tool */}
          <div className="glass rounded-2xl border border-border/20 p-6 md:p-8">
            <JsonFormatter locale="en" />
          </div>

          {/* How to use */}
          <div className="mt-12 glass rounded-2xl border border-border/20 p-8">
            <h2 className="mb-6 text-2xl font-bold text-white">How to use</h2>
            <ol className="space-y-5">
              {[
                {
                  n: "1",
                  t: "Paste your JSON or load a sample",
                  d: "Paste any JSON into the left panel or click the Sample button to load an example with nested objects, arrays and different value types. The validator analyses the content instantly.",
                },
                {
                  n: "2",
                  t: "Check errors with exact line and column",
                  d: "If the JSON contains a syntax error, a red banner appears at the bottom with the exact line and column number where the problem occurred, plus the original error message. Works in Chrome, Firefox and Safari.",
                },
                {
                  n: "3",
                  t: "Format, minify or sort keys",
                  d: "Use the indent selector (2 spaces / 4 spaces / tab) to beautify the JSON. Press Minify to compact it into a single line. Enable Sort Keys to alphabetically sort all keys recursively — great for diffing two JSON files.",
                },
                {
                  n: "4",
                  t: "Explore the tree view, copy or download",
                  d: "Switch to Tree view to navigate the JSON structure visually. Click any object or array to collapse or expand it. Nodes deeper than level 2 are collapsed by default. Copy the result or download it as output.json.",
                },
              ].map((step) => (
                <li key={step.n} className="flex gap-4">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
                    {step.n}
                  </span>
                  <div>
                    <h3 className="mb-1 font-semibold text-white">{step.t}</h3>
                    <p className="text-sm leading-relaxed text-text-muted">{step.d}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          {/* FAQ */}
          <div className="mt-8 glass rounded-2xl border border-border/20 p-8">
            <h2 className="mb-6 text-2xl font-bold text-white">FAQ</h2>
            <div className="space-y-6">
              {[
                {
                  q: "How does the exact error location work?",
                  a: "The formatter extracts the position from the native JavaScript engine's error message. In Chrome/Edge it reads the character position and calculates line and column. In Firefox/Safari it reads 'line N column M' directly. The result is always an accurate red banner.",
                },
                {
                  q: "What is JSON minification and when should I use it?",
                  a: "Minification removes all unnecessary whitespace and line breaks to produce the most compact JSON. Use it when sending data over a network (APIs, HTTP payloads), storing JSON in databases, or embedding it in HTML attributes.",
                },
                {
                  q: "What does Sort Keys do?",
                  a: "It alphabetically sorts all keys in all objects recursively. This is useful for comparing two JSON files with diff tools, generating deterministic outputs in tests, or improving readability when a JSON has many keys.",
                },
                {
                  q: "What is the tree view?",
                  a: "The tree view renders JSON as a collapsible tree where you can click objects and arrays to expand or collapse them. It is more comfortable than raw code when exploring deeply nested JSON structures.",
                },
                {
                  q: "Is my JSON sent to any server?",
                  a: "No. Everything — parsing, validation, formatting, syntax highlighting — happens entirely in your browser with pure JavaScript. No network request is made. Safe to use with API tokens, passwords or any sensitive data.",
                },
              ].map((item) => (
                <div key={item.q}>
                  <h3 className="mb-2 font-semibold text-white">{item.q}</h3>
                  <p className="text-sm leading-relaxed text-text-muted">{item.a}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Embed section */}
          <div className="mt-8 glass rounded-2xl border border-border/20 p-8">
            <h2 className="mb-4 text-xl font-bold text-white">Embed on your website</h2>
            <p className="mb-4 text-sm text-text-muted">
              Add this JSON formatter to any web page with a simple iframe. No attribution required, but a backlink is appreciated.
            </p>
            <pre className="overflow-x-auto rounded-lg bg-surface/80 p-4 text-xs text-text-muted">
              <code>{`<iframe\n  src="${EMBED_URL}"\n  width="100%"\n  height="700"\n  frameborder="0"\n  title="JSON Formatter"\n></iframe>`}</code>
            </pre>
          </div>

          {/* Tech stack */}
          <div className="mt-8 glass rounded-2xl border border-border/20 p-8">
            <h2 className="mb-4 text-xl font-bold text-white">Tech Stack</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-text-muted">
                <thead>
                  <tr className="border-b border-border/30 text-left">
                    <th className="pb-3 pr-6 font-semibold text-white">Technology</th>
                    <th className="pb-3 pr-6 font-semibold text-white">Version</th>
                    <th className="pb-3 font-semibold text-white">Purpose</th>
                  </tr>
                </thead>
                <tbody className="space-y-2">
                  {[
                    ["Next.js", "16.1.6", "React framework & SSR"],
                    ["React", "19", "UI components & state"],
                    ["TypeScript", "5", "Type safety"],
                    ["Tailwind CSS", "4", "Utility-first styling"],
                    ["react-icons", "5", "UI icons (FiCopy, FiDownload…)"],
                  ].map(([tech, ver, purpose]) => (
                    <tr key={tech} className="border-b border-border/10">
                      <td className="py-2.5 pr-6 font-medium text-text">{tech}</td>
                      <td className="py-2.5 pr-6">{ver}</td>
                      <td className="py-2.5">{purpose}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
