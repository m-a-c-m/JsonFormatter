"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import {
  FiCopy,
  FiCheck,
  FiTrash2,
  FiDownload,
} from "react-icons/fi";
import { MdDataObject } from "react-icons/md";

interface Props {
  locale?: string;
}

interface ErrorInfo {
  message: string;
  line: number;
  col: number;
}

interface JsonStats {
  objects: number;
  arrays: number;
  keys: number;
  depth: number;
  strings: number;
  numbers: number;
  nulls: number;
  booleans: number;
  bytes: number;
}

// ─── Pure helper functions ────────────────────────────────────────────────────

function extractError(jsonStr: string, e: SyntaxError): ErrorInfo {
  const msg = e.message;
  let line = 1;
  let col = 1;

  // Firefox/Safari: "JSON.parse: ... at line N column M"
  const ffMatch = msg.match(/line\s+(\d+)\s+col(?:umn)?\s+(\d+)/i);
  if (ffMatch) {
    line = parseInt(ffMatch[1], 10);
    col = parseInt(ffMatch[2], 10);
    return { message: msg.replace(/^JSON\.parse:\s*/i, "").split(" at line")[0].trim(), line, col };
  }

  // Chrome/Edge: "Unexpected token ... at position N" or "at JSON position N"
  const chromeMatch = msg.match(/position\s+(\d+)/i);
  if (chromeMatch) {
    const pos = parseInt(chromeMatch[1], 10);
    const before = jsonStr.slice(0, pos);
    const lines = before.split("\n");
    line = lines.length;
    col = (lines[lines.length - 1]?.length ?? 0) + 1;
    const cleanMsg = msg.replace(/\s+\(JSON position \d+\)/i, "").replace(/\s+at position \d+/i, "");
    return { message: cleanMsg, line, col };
  }

  return { message: msg, line: 1, col: 1 };
}

function sortObjectKeys(data: unknown): unknown {
  if (Array.isArray(data)) return data.map(sortObjectKeys);
  if (data !== null && typeof data === "object") {
    return Object.keys(data as Record<string, unknown>)
      .sort()
      .reduce<Record<string, unknown>>((acc, key) => {
        acc[key] = sortObjectKeys((data as Record<string, unknown>)[key]);
        return acc;
      }, {});
  }
  return data;
}

function formatOutput(
  data: unknown,
  indent: 2 | 4 | "tab",
  sort: boolean,
  minify: boolean
): string {
  const processed = sort ? sortObjectKeys(data) : data;
  if (minify) return JSON.stringify(processed);
  const indentStr = indent === "tab" ? "\t" : indent;
  return JSON.stringify(processed, null, indentStr);
}

function analyzeJson(data: unknown, depth = 0): JsonStats {
  const stats: JsonStats = {
    objects: 0,
    arrays: 0,
    keys: 0,
    depth: 0,
    strings: 0,
    numbers: 0,
    nulls: 0,
    booleans: 0,
    bytes: 0,
  };

  function walk(node: unknown, d: number) {
    if (d > stats.depth) stats.depth = d;
    if (Array.isArray(node)) {
      stats.arrays++;
      node.forEach((v) => walk(v, d + 1));
    } else if (node !== null && typeof node === "object") {
      stats.objects++;
      const entries = Object.entries(node as Record<string, unknown>);
      stats.keys += entries.length;
      entries.forEach(([, v]) => walk(v, d + 1));
    } else if (node === null) {
      stats.nulls++;
    } else if (typeof node === "boolean") {
      stats.booleans++;
    } else if (typeof node === "number") {
      stats.numbers++;
    } else if (typeof node === "string") {
      stats.strings++;
    }
  }

  walk(data, depth);
  return stats;
}

function highlightJson(json: string): string {
  // Escape HTML first
  const escaped = json
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  return escaped.replace(
    /("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?)/g,
    (match) => {
      if (/^"/.test(match)) {
        if (/:$/.test(match)) {
          // Key
          return `<span class="json-key">${match}</span>`;
        }
        // String value
        return `<span class="json-string">${match}</span>`;
      }
      if (/true|false/.test(match)) {
        return `<span class="json-bool">${match}</span>`;
      }
      if (/null/.test(match)) {
        return `<span class="json-null">${match}</span>`;
      }
      return `<span class="json-number">${match}</span>`;
    }
  );
}

function initExpandedPaths(data: unknown, maxDepth = 2): Set<string> {
  const paths = new Set<string>();

  function walk(node: unknown, path: string, d: number) {
    if (d >= maxDepth) return;
    if (Array.isArray(node)) {
      paths.add(path);
      node.forEach((v, i) => walk(v, `${path}[${i}]`, d + 1));
    } else if (node !== null && typeof node === "object") {
      paths.add(path);
      Object.entries(node as Record<string, unknown>).forEach(([k, v]) =>
        walk(v, `${path}.${k}`, d + 1)
      );
    }
  }

  walk(data, "root", 0);
  return paths;
}

// ─── TreeNode component ───────────────────────────────────────────────────────

interface TreeNodeProps {
  keyName: string | null;
  data: unknown;
  path: string;
  depth: number;
  expandedPaths: Set<string>;
  onToggle: (path: string) => void;
}

function TreeNode({ keyName, data, path, depth, expandedPaths, onToggle }: TreeNodeProps) {
  const isExpanded = expandedPaths.has(path);
  const indent = depth * 16;

  if (Array.isArray(data)) {
    const count = data.length;
    return (
      <div style={{ paddingLeft: depth > 0 ? indent : 0 }}>
        <button
          onClick={() => onToggle(path)}
          className="flex items-center gap-1 hover:opacity-80 transition-opacity text-left w-full"
        >
          <span className="text-text-muted/50 text-xs">{isExpanded ? "▾" : "▸"}</span>
          {keyName !== null && (
            <span className="text-violet-400 text-sm font-mono">{`"${keyName}"`}<span className="text-text-muted">: </span></span>
          )}
          <span className="text-sky-400 text-sm font-mono">
            [{isExpanded ? "" : ` ${count} item${count !== 1 ? "s" : ""} `}{isExpanded ? "" : "]"}
          </span>
        </button>
        {isExpanded && (
          <>
            {data.map((item, i) => (
              <TreeNode
                key={i}
                keyName={null}
                data={item}
                path={`${path}[${i}]`}
                depth={depth + 1}
                expandedPaths={expandedPaths}
                onToggle={onToggle}
              />
            ))}
            <div style={{ paddingLeft: indent }} className="text-sky-400 text-sm font-mono">]</div>
          </>
        )}
      </div>
    );
  }

  if (data !== null && typeof data === "object") {
    const entries = Object.entries(data as Record<string, unknown>);
    const count = entries.length;
    return (
      <div style={{ paddingLeft: depth > 0 ? indent : 0 }}>
        <button
          onClick={() => onToggle(path)}
          className="flex items-center gap-1 hover:opacity-80 transition-opacity text-left w-full"
        >
          <span className="text-text-muted/50 text-xs">{isExpanded ? "▾" : "▸"}</span>
          {keyName !== null && (
            <span className="text-violet-400 text-sm font-mono">{`"${keyName}"`}<span className="text-text-muted">: </span></span>
          )}
          <span className="text-text-muted text-sm font-mono">
            {"{"}
            {isExpanded ? "" : ` ${count} key${count !== 1 ? "s" : ""} `}
            {isExpanded ? "" : "}"}
          </span>
        </button>
        {isExpanded && (
          <>
            {entries.map(([k, v]) => (
              <TreeNode
                key={k}
                keyName={k}
                data={v}
                path={`${path}.${k}`}
                depth={depth + 1}
                expandedPaths={expandedPaths}
                onToggle={onToggle}
              />
            ))}
            <div style={{ paddingLeft: indent }} className="text-text-muted text-sm font-mono">{"}"}</div>
          </>
        )}
      </div>
    );
  }

  // Primitive
  let valueEl: React.ReactNode;
  if (data === null) {
    valueEl = <span className="text-red-400 text-sm font-mono">null</span>;
  } else if (typeof data === "boolean") {
    valueEl = <span className="text-amber-400 text-sm font-mono">{String(data)}</span>;
  } else if (typeof data === "number") {
    valueEl = <span className="text-sky-400 text-sm font-mono">{String(data)}</span>;
  } else {
    valueEl = <span className="text-emerald-400 text-sm font-mono">{`"${String(data)}"`}</span>;
  }

  return (
    <div style={{ paddingLeft: depth > 0 ? indent : 0 }} className="flex items-start gap-1 py-0.5">
      <span className="text-text-muted/20 text-xs">·</span>
      {keyName !== null && (
        <span className="text-violet-400 text-sm font-mono shrink-0">{`"${keyName}"`}<span className="text-text-muted">: </span></span>
      )}
      {valueEl}
    </div>
  );
}

// ─── Sample JSON ─────────────────────────────────────────────────────────────

const SAMPLE_JSON = `{
  "user": {
    "id": 1,
    "name": "Miguel Ángel",
    "email": "miguel@example.com",
    "active": true,
    "score": 9.8,
    "address": { "city": "Guadalajara", "country": "Spain", "zip": "19001" },
    "tags": ["developer", "designer", "open-source"],
    "metadata": null
  },
  "posts": [
    { "id": 101, "title": "Getting started with Next.js", "views": 1520 },
    { "id": 102, "title": "Tailwind CSS tips", "views": 843 }
  ],
  "pagination": { "page": 1, "perPage": 10, "total": 2 }
}`;

// ─── Main component ───────────────────────────────────────────────────────────

export default function JsonFormatter({ locale = "es" }: Props) {
  const isEs = locale === "es";

  const [input, setInput] = useState("");
  const [parsedData, setParsedData] = useState<unknown>(null);
  const [error, setError] = useState<ErrorInfo | null>(null);
  const [indent, setIndent] = useState<2 | 4 | "tab">(2);
  const [sortKeys, setSortKeys] = useState(false);
  const [viewMode, setViewMode] = useState<"code" | "tree">("code");
  const [isMinified, setIsMinified] = useState(false);
  const [copiedInput, setCopiedInput] = useState(false);
  const [copiedOutput, setCopiedOutput] = useState(false);
  const [expandedPaths, setExpandedPaths] = useState<Set<string>>(new Set());

  // Parse on input change
  useEffect(() => {
    if (!input.trim()) {
      setParsedData(null);
      setError(null);
      return;
    }
    try {
      const parsed = JSON.parse(input);
      setParsedData(parsed);
      setError(null);
      setExpandedPaths(initExpandedPaths(parsed, 2));
    } catch (e) {
      setParsedData(null);
      setError(extractError(input, e as SyntaxError));
    }
  }, [input]);

  // Compute output text
  const outputText = useMemo(() => {
    if (!parsedData && parsedData !== false && parsedData !== 0) return "";
    return formatOutput(parsedData, indent, sortKeys, isMinified);
  }, [parsedData, indent, sortKeys, isMinified]);

  // Stats
  const stats = useMemo<JsonStats | null>(() => {
    if (parsedData === null || parsedData === undefined) return null;
    const s = analyzeJson(parsedData);
    s.bytes = new TextEncoder().encode(outputText).length;
    return s;
  }, [parsedData, outputText]);

  const highlighted = useMemo(() => {
    if (!outputText) return "";
    return highlightJson(outputText);
  }, [outputText]);

  // Toggle tree path
  const handleToggle = useCallback((path: string) => {
    setExpandedPaths((prev) => {
      const next = new Set(prev);
      if (next.has(path)) next.delete(path);
      else next.add(path);
      return next;
    });
  }, []);

  // Copy helpers
  const copyText = async (text: string, which: "input" | "output") => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      if (which === "input") {
        setCopiedInput(true);
        setTimeout(() => setCopiedInput(false), 2000);
      } else {
        setCopiedOutput(true);
        setTimeout(() => setCopiedOutput(false), 2000);
      }
    } catch {
      // ignore
    }
  };

  // Download
  const downloadOutput = () => {
    if (!outputText) return;
    const blob = new Blob([outputText], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "output.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  // Escape/Unescape
  const handleEscape = () => {
    if (!input.trim()) return;
    const trimmed = input.trim();
    // If it's a JSON string wrapping JSON, unwrap it
    if (trimmed.startsWith('"')) {
      try {
        const unescaped = JSON.parse(trimmed) as string;
        if (typeof unescaped === "string") {
          // Try to parse the inner string as JSON
          try {
            JSON.parse(unescaped);
            setInput(unescaped);
            return;
          } catch {
            setInput(unescaped);
            return;
          }
        }
      } catch {
        // not a JSON string, escape the current input
      }
    }
    // Escape current input as a JSON string
    setInput(JSON.stringify(input));
  };

  const formatBytes = (n: number) => {
    if (n < 1024) return `${n} B`;
    return `${(n / 1024).toFixed(1)} KB`;
  };

  return (
    <>
      {/* Inline styles for syntax highlighting */}
      <style>{`
        .json-key    { color: #a78bfa; }
        .json-string { color: #34d399; }
        .json-number { color: #38bdf8; }
        .json-bool   { color: #fbbf24; }
        .json-null   { color: #f87171; }
      `}</style>

      <div className="flex flex-col gap-4">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setInput(SAMPLE_JSON)}
            className="rounded-lg border border-border/40 bg-surface/60 px-3 py-1.5 text-xs text-text-muted transition-colors hover:border-primary/40 hover:text-text"
          >
            {isEs ? "Ejemplo" : "Sample"}
          </button>
          <button
            onClick={handleEscape}
            className="rounded-lg border border-border/40 bg-surface/60 px-3 py-1.5 text-xs text-text-muted transition-colors hover:border-primary/40 hover:text-text"
          >
            Escape/Unescape
          </button>
          <button
            onClick={() => { setInput(""); setParsedData(null); setError(null); }}
            className="rounded-lg border border-border/40 bg-surface/60 px-3 py-1.5 text-xs text-text-muted transition-colors hover:border-red-500/40 hover:text-red-400 flex items-center gap-1"
          >
            <FiTrash2 className="text-xs" />
            {isEs ? "Limpiar" : "Clear"}
          </button>

          <div className="ml-auto flex items-center gap-3 flex-wrap">
            {/* Sort keys */}
            <label className="flex items-center gap-1.5 cursor-pointer text-xs text-text-muted">
              <input
                type="checkbox"
                checked={sortKeys}
                onChange={(e) => setSortKeys(e.target.checked)}
                className="accent-primary"
              />
              {isEs ? "Ordenar claves" : "Sort keys"}
            </label>

            {/* Minify toggle */}
            <button
              onClick={() => setIsMinified((m) => !m)}
              className={`rounded-lg border px-3 py-1.5 text-xs transition-colors ${
                isMinified
                  ? "border-primary/50 bg-primary/10 text-primary"
                  : "border-border/40 bg-surface/60 text-text-muted hover:border-primary/40 hover:text-text"
              }`}
            >
              Minify
            </button>

            {/* Indent selector */}
            <div className="flex items-center rounded-lg border border-border/40 overflow-hidden text-xs">
              {([2, 4, "tab"] as const).map((v) => (
                <button
                  key={v}
                  onClick={() => { setIndent(v); setIsMinified(false); }}
                  className={`px-2.5 py-1.5 transition-colors ${
                    indent === v && !isMinified
                      ? "bg-primary/20 text-primary"
                      : "bg-surface/60 text-text-muted hover:text-text"
                  }`}
                >
                  {v === "tab" ? "↹" : `${v}sp`}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Two-panel layout */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {/* INPUT panel */}
          <div className="flex flex-col gap-2">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={isEs ? "Pega tu JSON aquí…" : "Paste your JSON here…"}
              spellCheck={false}
              className="min-h-[400px] w-full resize-y rounded-xl border border-border/30 bg-surface/40 p-4 font-mono text-sm text-text leading-relaxed placeholder:text-text-muted/40 focus:border-primary/40 focus:outline-none focus:ring-1 focus:ring-primary/20 transition-colors"
            />
            {/* Input footer */}
            <div className="flex items-center justify-between text-xs text-text-muted/60">
              {error ? (
                <span>
                  {isEs ? "Línea" : "Line"} {error.line}, {isEs ? "col" : "col"} {error.col}
                </span>
              ) : (
                <span>{input.length > 0 ? `${input.length} chars` : ""}</span>
              )}
              <button
                onClick={() => copyText(input, "input")}
                disabled={!input}
                className="flex items-center gap-1 rounded px-2 py-1 transition-colors hover:text-text disabled:opacity-30"
              >
                {copiedInput ? <FiCheck className="text-green-400" /> : <FiCopy />}
                {isEs ? "Copiar entrada" : "Copy input"}
              </button>
            </div>
          </div>

          {/* OUTPUT panel */}
          <div className="flex flex-col gap-2">
            <div className="min-h-[400px] overflow-auto rounded-xl border border-border/30 bg-surface/40 p-4">
              {viewMode === "code" ? (
                outputText ? (
                  <pre
                    className="font-mono text-sm leading-relaxed whitespace-pre"
                    dangerouslySetInnerHTML={{ __html: highlighted }}
                  />
                ) : (
                  <span className="text-sm text-text-muted/40 font-mono">
                    {isEs ? "El output aparecerá aquí…" : "Output will appear here…"}
                  </span>
                )
              ) : (
                parsedData !== null && parsedData !== undefined ? (
                  <div className="font-mono text-sm leading-relaxed">
                    <TreeNode
                      keyName={null}
                      data={parsedData}
                      path="root"
                      depth={0}
                      expandedPaths={expandedPaths}
                      onToggle={handleToggle}
                    />
                  </div>
                ) : (
                  <span className="text-sm text-text-muted/40 font-mono">
                    {isEs ? "Vista árbol disponible con JSON válido." : "Tree view available with valid JSON."}
                  </span>
                )
              )}
            </div>
            {/* Output footer */}
            <div className="flex items-center justify-between gap-2 flex-wrap text-xs text-text-muted/60">
              {/* Code / Tree toggle */}
              <div className="flex items-center rounded-lg border border-border/40 overflow-hidden text-xs">
                {(["code", "tree"] as const).map((m) => (
                  <button
                    key={m}
                    onClick={() => setViewMode(m)}
                    className={`px-3 py-1.5 transition-colors capitalize ${
                      viewMode === m
                        ? "bg-primary/20 text-primary"
                        : "bg-surface/60 text-text-muted hover:text-text"
                    }`}
                  >
                    {m === "code" ? (isEs ? "Código" : "Code") : "Tree"}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => copyText(outputText, "output")}
                  disabled={!outputText}
                  className="flex items-center gap-1 rounded px-2 py-1 transition-colors hover:text-text disabled:opacity-30"
                >
                  {copiedOutput ? <FiCheck className="text-green-400" /> : <FiCopy />}
                  {isEs ? "Copiar" : "Copy"}
                </button>
                <button
                  onClick={downloadOutput}
                  disabled={!outputText}
                  className="flex items-center gap-1 rounded px-2 py-1 transition-colors hover:text-text disabled:opacity-30"
                >
                  <FiDownload />
                  .json
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Error banner */}
        {error && input.trim() && (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400">
            <span className="font-semibold">⚠ {isEs ? `Error en línea ${error.line}, columna ${error.col}` : `Error at line ${error.line}, column ${error.col}`}</span>
            {" — "}
            {error.message}
          </div>
        )}

        {/* Stats bar */}
        {stats && !error && (
          <div className="rounded-xl border border-green-500/20 bg-green-500/5 px-4 py-3">
            <div className="flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-text-muted">
              <span><span className="text-green-400 font-medium">{stats.objects}</span> {isEs ? "objetos" : "objects"}</span>
              <span><span className="text-green-400 font-medium">{stats.arrays}</span> {isEs ? "arrays" : "arrays"}</span>
              <span><span className="text-green-400 font-medium">{stats.keys}</span> {isEs ? "claves" : "keys"}</span>
              <span><span className="text-green-400 font-medium">{stats.depth}</span> {isEs ? "profundidad" : "depth"}</span>
              <span><span className="text-green-400 font-medium">{stats.strings}</span> {isEs ? "strings" : "strings"}</span>
              <span><span className="text-green-400 font-medium">{stats.numbers}</span> {isEs ? "números" : "numbers"}</span>
              <span><span className="text-green-400 font-medium">{stats.nulls}</span> nulls</span>
              <span><span className="text-green-400 font-medium">{stats.booleans}</span> booleans</span>
              <span className="ml-auto font-medium text-text-muted/80">{formatBytes(stats.bytes)}</span>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
