"use client";

import { useState } from "react";
import { CopyOutput } from "./workbench";

const panelClass =
  "rounded-2xl border border-white/10 bg-white/[0.035] p-5 sm:p-7";
const fieldClass =
  "mt-2 w-full rounded-lg border border-white/10 bg-slate-950/70 px-3 py-2 text-sm text-white outline-none transition focus:border-cyan-300/60 focus:ring-2 focus:ring-cyan-300/20";
const labelClass = "block text-sm font-medium text-slate-200";
const buttonClass =
  "rounded-lg border border-cyan-200/20 bg-cyan-300/10 px-3 py-2 text-sm font-semibold text-cyan-100 transition-colors hover:bg-cyan-300/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300/50 disabled:cursor-not-allowed disabled:opacity-40";

function bytesToBase64(bytes: Uint8Array) {
  let binary = "";
  const chunkSize = 0x8000;
  for (let offset = 0; offset < bytes.length; offset += chunkSize) {
    binary += String.fromCharCode(
      ...bytes.subarray(offset, offset + chunkSize),
    );
  }
  return btoa(binary);
}

function convertBase64(value: string, direction: "encode" | "decode") {
  if (direction === "encode") {
    return bytesToBase64(new TextEncoder().encode(value));
  }

  const binary = atob(value.replace(/\s/g, ""));
  const bytes = Uint8Array.from(binary, character => character.charCodeAt(0));
  return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
}

type RegexMatch = {
  match: string;
  index: number;
  groups: string[];
};

type RegexWorkerResult = {
  matches: RegexMatch[];
  truncated: boolean;
  error?: string;
  timedOut?: boolean;
};

function runRegexInWorker(
  pattern: string,
  flags: string,
  input: string,
): Promise<RegexWorkerResult> {
  const workerSource = `
    self.onmessage = function(event) {
      try {
        const expression = new RegExp(event.data.pattern, event.data.flags);
        const matches = [];
        let match;
        let truncated = false;
        do {
          match = expression.exec(event.data.input);
          if (!match) break;
          if (matches.length === 100) {
            truncated = true;
            break;
          }
          matches.push({
            match: match[0],
            index: match.index,
            groups: match.slice(1).map(function(group) {
              return group === undefined ? "" : group;
            })
          });
          if (!expression.global) break;
          if (match[0] === "") expression.lastIndex += 1;
        } while (true);
        self.postMessage({ matches: matches, truncated: truncated });
      } catch (error) {
        self.postMessage({
          matches: [],
          truncated: false,
          error: error instanceof Error ? error.message : String(error)
        });
      }
    };
  `;
  const workerUrl = URL.createObjectURL(
    new Blob([workerSource], { type: "text/javascript" }),
  );

  return new Promise((resolve, reject) => {
    let worker: Worker;
    try {
      worker = new Worker(workerUrl);
    } catch (error) {
      URL.revokeObjectURL(workerUrl);
      reject(error);
      return;
    }

    const timeoutId = window.setTimeout(() => {
      cleanup();
      resolve({
        matches: [],
        truncated: false,
        error: "Regex evaluation exceeded 500 ms and was stopped.",
        timedOut: true,
      });
    }, 500);
    const cleanup = () => {
      window.clearTimeout(timeoutId);
      worker.terminate();
      URL.revokeObjectURL(workerUrl);
    };

    worker.onmessage = event => {
      cleanup();
      resolve(event.data as RegexWorkerResult);
    };
    worker.onerror = event => {
      event.preventDefault();
      cleanup();
      reject(new Error(event.message || "The regex worker failed."));
    };
    worker.postMessage({ pattern, flags, input });
  });
}

function Base64Tool() {
  const [direction, setDirection] = useState<"encode" | "decode">("encode");
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");

  function convert() {
    try {
      setOutput(convertBase64(input, direction));
      setError("");
    } catch (conversionError) {
      setOutput("");
      setError(
        conversionError instanceof Error
          ? conversionError.message
          : String(conversionError),
      );
    }
  }

  return (
    <section id="base64" className={panelClass}>
      <h2 className="text-2xl font-semibold">Base64 text converter</h2>
      <p className="mt-2 text-sm leading-relaxed text-slate-400">
        Encode UTF-8 text or decode Base64 back to text. Conversion happens
        locally in your browser.
      </p>
      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <div className="space-y-4">
          <label className={labelClass}>
            Conversion
            <select
              value={direction}
              onChange={event => {
                setDirection(
                  event.target.value === "decode" ? "decode" : "encode",
                );
                setOutput("");
                setError("");
              }}
              className={fieldClass}
            >
              <option value="encode">Text to Base64</option>
              <option value="decode">Base64 to text</option>
            </select>
          </label>
          <label className={labelClass}>
            {direction === "encode" ? "Text input" : "Base64 input"}
            <textarea
              value={input}
              maxLength={1_000_000}
              onChange={event => {
                setInput(event.target.value);
                setOutput("");
                setError("");
              }}
              placeholder={
                direction === "encode"
                  ? "Enter text to encode (Unicode is supported)"
                  : "Paste Base64 text to decode"
              }
              className={`${fieldClass} min-h-40 resize-y`}
            />
          </label>
          <button type="button" onClick={convert} className={buttonClass}>
            {direction === "encode" ? "Encode" : "Decode"}
          </button>
          {error && (
            <p role="alert" className="text-sm text-rose-300">
              Could not {direction}: {error}
            </p>
          )}
        </div>
        <CopyOutput
          value={output}
          label={direction === "encode" ? "Base64 output" : "Decoded text"}
          buttonLabel="Copy output"
          disabled={!output}
        />
      </div>
    </section>
  );
}

function JsonTool() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [indentation, setIndentation] = useState("2");
  const [error, setError] = useState("");

  function formatJson() {
    try {
      const parsed: unknown = JSON.parse(input);
      const spacing =
        indentation === "compact" ? undefined : Number(indentation);
      setOutput(JSON.stringify(parsed, null, spacing));
      setError("");
    } catch (formatError) {
      setOutput("");
      setError(
        formatError instanceof Error
          ? formatError.message
          : String(formatError),
      );
    }
  }

  return (
    <section id="json" className={panelClass}>
      <h2 className="text-2xl font-semibold">JSON formatter &amp; validator</h2>
      <p className="mt-2 text-sm leading-relaxed text-slate-400">
        Validate JSON and format it with your preferred indentation, or
        minify it. Input stays in your browser.
      </p>
      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <div className="space-y-4">
          <label className={labelClass}>
            JSON input
            <textarea
              value={input}
              maxLength={500_000}
              onChange={event => {
                setInput(event.target.value);
                setOutput("");
                setError("");
              }}
              placeholder={'{"name":"Ada","active":true}'}
              className={`${fieldClass} min-h-48 resize-y font-mono text-xs leading-relaxed`}
            />
          </label>
          <div className="flex flex-wrap items-end gap-3">
            <label className={`${labelClass} min-w-40 flex-1`}>
              Indentation
              <select
                value={indentation}
                onChange={event => {
                  setIndentation(event.target.value);
                  setOutput("");
                  setError("");
                }}
                className={fieldClass}
              >
                <option value="2">2 spaces</option>
                <option value="4">4 spaces</option>
                <option value="compact">Minified</option>
              </select>
            </label>
            <button
              type="button"
              onClick={formatJson}
              className={buttonClass}
            >
              Format &amp; validate
            </button>
          </div>
          {error && (
            <p role="alert" className="text-sm text-rose-300">
              Invalid JSON: {error}
            </p>
          )}
        </div>
        <CopyOutput
          value={output}
          label="Formatted JSON"
          buttonLabel="Copy JSON"
          disabled={!output}
        />
      </div>
    </section>
  );
}

function RegexTool() {
  const [pattern, setPattern] = useState("");
  const [input, setInput] = useState("");
  const [flags, setFlags] = useState({ global: true, ignoreCase: false, multiline: false });
  const [matches, setMatches] = useState<RegexMatch[]>([]);
  const [truncated, setTruncated] = useState(false);
  const [error, setError] = useState("");
  const [isTesting, setIsTesting] = useState(false);
  const [hasTested, setHasTested] = useState(false);

  function resetResults() {
    setMatches([]);
    setTruncated(false);
    setError("");
    setHasTested(false);
  }

  const regexFlags = [
    flags.global ? "g" : "",
    flags.ignoreCase ? "i" : "",
    flags.multiline ? "m" : "",
  ].join("");

  async function testRegex() {
    setError("");
    setMatches([]);
    setTruncated(false);
    setHasTested(false);
    setIsTesting(true);
    try {
      const result = await runRegexInWorker(pattern, regexFlags, input);
      if (result.error) {
        setError(
          result.timedOut ? result.error : `Invalid regex: ${result.error}`,
        );
      } else {
        setMatches(result.matches);
        setTruncated(result.truncated);
        setHasTested(true);
      }
    } catch (workerError) {
      const message =
        workerError instanceof Error ? workerError.message : String(workerError);
      setError(message);
    } finally {
      setIsTesting(false);
    }
  }

  return (
    <section id="regex" className={panelClass}>
      <h2 className="text-2xl font-semibold">Regex tester</h2>
      <p className="mt-2 text-sm leading-relaxed text-slate-400">
        Test a regular expression against sample text. Evaluation runs in a
        disposable worker and stops after 500 ms. Pattern length is limited to
        1,000 characters, input to 20,000 characters, and results to 100 matches.
      </p>
      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <div className="space-y-4">
          <label className={labelClass}>
            Regular expression
            <input
              type="text"
              value={pattern}
              maxLength={1_000}
              disabled={isTesting}
              onChange={event => {
                setPattern(event.target.value);
                resetResults();
              }}
              placeholder="e.g. (\\w+)@(\\w+\\.\\w+)"
              className={`${fieldClass} font-mono`}
            />
          </label>
          <fieldset disabled={isTesting}>
            <legend className={labelClass}>Flags</legend>
            <div className="mt-2 flex flex-wrap gap-4">
              {(
                [
                  ["global", "Global (g)"],
                  ["ignoreCase", "Ignore case (i)"],
                  ["multiline", "Multiline (m)"],
                ] as const
              ).map(([name, label]) => (
                <label key={name} className="flex items-center gap-2 text-sm text-slate-300">
                  <input
                    type="checkbox"
                    checked={flags[name]}
                    onChange={event => {
                      setFlags(previous => ({
                        ...previous,
                        [name]: event.target.checked,
                      }));
                      resetResults();
                    }}
                    className="accent-cyan-300"
                  />
                  {label}
                </label>
              ))}
            </div>
          </fieldset>
          <label className={labelClass}>
            Test text
            <textarea
              value={input}
              maxLength={20_000}
              disabled={isTesting}
              onChange={event => {
                setInput(event.target.value);
                resetResults();
              }}
              placeholder="Enter text to test against the expression"
              className={`${fieldClass} min-h-40 resize-y font-mono text-xs leading-relaxed`}
            />
          </label>
          <button
            type="button"
            onClick={testRegex}
            disabled={isTesting || !pattern}
            className={buttonClass}
          >
            {isTesting ? "Testing…" : "Test regex"}
          </button>
        </div>
        <div aria-live="polite" className="min-h-40 rounded-xl border border-white/10 bg-slate-950/50 p-4">
          {error ? (
            <p role="alert" className="text-sm text-rose-300">
              {error}
            </p>
          ) : hasTested && matches.length > 0 ? (
            <>
              <p className="mb-3 text-sm font-semibold text-emerald-300">
                {matches.length}
                {truncated ? "+" : ""} match{matches.length === 1 ? "" : "es"}
              </p>
              <ol className="max-h-72 space-y-3 overflow-auto">
                {matches.map((item, index) => (
                  <li
                    key={`${item.index}-${index}`}
                    className="rounded-lg border border-white/10 bg-white/[0.03] p-3"
                  >
                    <p className="break-all font-mono text-sm text-white">
                      {JSON.stringify(item.match)}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      Index: {item.index}
                    </p>
                    {item.groups.length > 0 && (
                      <p className="mt-1 break-all text-xs text-slate-400">
                        Groups: {item.groups.map(group => JSON.stringify(group)).join(", ")}
                      </p>
                    )}
                  </li>
                ))}
              </ol>
              {truncated && (
                <p className="mt-3 text-xs text-amber-200">
                  Showing the first 100 matches.
                </p>
              )}
            </>
          ) : hasTested ? (
            <p className="text-sm text-slate-400">No matches found.</p>
          ) : (
            <p className="text-sm text-slate-400">
              {isTesting
                ? "Testing expression…"
                : "Match results will appear here."}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

export default function AdditionalTools() {
  return (
    <div className="mt-8 space-y-8">
      <Base64Tool />
      <RegexTool />
      <JsonTool />
    </div>
  );
}
