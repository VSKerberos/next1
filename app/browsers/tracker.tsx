"use client";

import { useEffect, useMemo, useState } from "react";

const WEB_FEATURES_URL =
  "https://cdn.jsdelivr.net/npm/web-features@latest/data.json";
const BROWSER_KEYS = ["chrome", "firefox", "safari"] as const;
const BROWSER_DETAILS = {
  chrome: {
    name: "Chrome",
    releaseNotes: "https://chromereleases.googleblog.com/",
  },
  firefox: {
    name: "Firefox",
    releaseNotes: "https://www.mozilla.org/firefox/releases/",
  },
  safari: {
    name: "Safari",
    releaseNotes: "https://developer.apple.com/documentation/safari-release-notes",
  },
} as const;

type BrowserKey = (typeof BROWSER_KEYS)[number];
type BaselineLevel = "low" | "high" | false;

type BrowserRelease = {
  version: string;
  date: string;
};

type BrowserVersion = BrowserRelease & {
  key: BrowserKey;
  name: string;
  releaseNotes: string;
};

type FeatureStatus = {
  baseline?: BaselineLevel;
  baselineLowDate?: string;
  baselineHighDate?: string;
  support: Partial<Record<BrowserKey, string>>;
};

type BaselineFeature = {
  id: string;
  name: string;
  description?: string;
  status: FeatureStatus;
  discouragedReason?: string;
};

type TrackerData = {
  browsers: BrowserVersion[];
  features: BaselineFeature[];
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isBaselineLevel(value: unknown): value is BaselineLevel {
  return value === "low" || value === "high" || value === false;
}

function readLatestRelease(
  browserKey: BrowserKey,
  rawBrowser: unknown,
): BrowserVersion {
  if (!isRecord(rawBrowser) || !Array.isArray(rawBrowser.releases)) {
    throw new Error(`Release history for ${BROWSER_DETAILS[browserKey].name} is missing.`);
  }

  const releases = rawBrowser.releases.filter(
    (release): release is Record<string, unknown> =>
      isRecord(release) &&
      typeof release.version === "string" &&
      /^\d{4}-\d{2}-\d{2}$/.test(String(release.date)),
  );
  const latest = releases.reduce<Record<string, unknown> | null>(
    (current, release) =>
      current === null || String(release.date) > String(current.date)
        ? release
        : current,
    null,
  );

  if (latest === null) {
    throw new Error(`No dated stable releases found for ${BROWSER_DETAILS[browserKey].name}.`);
  }

  return {
    key: browserKey,
    name: BROWSER_DETAILS[browserKey].name,
    releaseNotes: BROWSER_DETAILS[browserKey].releaseNotes,
    version: String(latest.version),
    date: String(latest.date),
  };
}

function readFeature(featureId: string, value: unknown): BaselineFeature | null {
  if (
    !isRecord(value) ||
    value.kind !== "feature" ||
    typeof value.name !== "string" ||
    !isRecord(value.status)
  ) {
    return null;
  }

  const rawStatus = value.status;
  const baseline = isBaselineLevel(rawStatus.baseline)
    ? rawStatus.baseline
    : undefined;
  const supportRecord = isRecord(rawStatus.support) ? rawStatus.support : {};
  const support: Partial<Record<BrowserKey, string>> = {};
  for (const browserKey of BROWSER_KEYS) {
    const version = supportRecord[browserKey];
    if (typeof version === "string") {
      support[browserKey] = version;
    }
  }

  const discouraged = isRecord(value.discouraged) ? value.discouraged : null;
  const discouragedReason =
    discouraged && typeof discouraged.reason === "string"
      ? discouraged.reason
      : undefined;

  return {
    id: featureId,
    name: value.name,
    description:
      typeof value.description === "string" ? value.description : undefined,
    status: {
      baseline,
      baselineLowDate:
        typeof rawStatus.baseline_low_date === "string"
          ? rawStatus.baseline_low_date
          : undefined,
      baselineHighDate:
        typeof rawStatus.baseline_high_date === "string"
          ? rawStatus.baseline_high_date
          : undefined,
      support,
    },
    discouragedReason,
  };
}

function parseTrackerData(value: unknown): TrackerData {
  if (!isRecord(value)) {
    throw new Error("The Baseline data feed returned an unexpected format.");
  }
  const rawBrowsers = value.browsers;
  const rawFeatures = value.features;
  if (!isRecord(rawBrowsers) || !isRecord(rawFeatures)) {
    throw new Error("The Baseline data feed returned an unexpected format.");
  }

  const browsers = BROWSER_KEYS.map(browserKey =>
    readLatestRelease(browserKey, rawBrowsers[browserKey]),
  );
  const features = Object.entries(rawFeatures)
    .map(([featureId, feature]) => readFeature(featureId, feature))
    .filter((feature): feature is BaselineFeature => feature !== null);

  return { browsers, features };
}

function formatDate(date: string) {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));
}

function formatCheckedAt(date: string) {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(date));
}

function baselineLabel(level: BaselineLevel | undefined) {
  if (level === "high") return "Widely available";
  if (level === "low") return "Newly available";
  if (level === false) return "Limited availability";
  return "No Baseline status";
}

function baselineClass(level: BaselineLevel | undefined) {
  if (level === "high") {
    return "border-emerald-200/20 bg-emerald-300/10 text-emerald-200";
  }
  if (level === "low") {
    return "border-cyan-200/20 bg-cyan-300/10 text-cyan-100";
  }
  return "border-slate-200/15 bg-white/[0.04] text-slate-300";
}

export default function BrowserTracker() {
  const [data, setData] = useState<TrackerData | null>(null);
  const [checkedAt, setCheckedAt] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [refreshVersion, setRefreshVersion] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadData() {
      setIsLoading(true);
      setError(null);
      try {
        const response = await fetch(WEB_FEATURES_URL, {
          cache: "no-cache",
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error(`Baseline feed request failed (${response.status}).`);
        }

        const nextData = parseTrackerData(await response.json());
        setData(nextData);
        setCheckedAt(new Date().toISOString());
      } catch (loadError) {
        if (controller.signal.aborted) return;
        const message =
          loadError instanceof Error ? loadError.message : String(loadError);
        console.error("Could not load browser and Baseline data.", loadError);
        setError(message);
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    void loadData();
    return () => controller.abort();
  }, [refreshVersion]);

  const matchingFeatures = useMemo(() => {
    if (!data) return [];
    const query = search.trim().toLowerCase();
    if (!query) {
      const cutoff = new Date();
      cutoff.setUTCDate(cutoff.getUTCDate() - 30);
      const cutoffDate = cutoff.toISOString().slice(0, 10);
      return data.features
        .filter(
          feature =>
            feature.status.baseline === "low" &&
            feature.status.baselineLowDate !== undefined &&
            feature.status.baselineLowDate >= cutoffDate,
        )
        .sort((left, right) =>
          (right.status.baselineLowDate ?? "").localeCompare(
            left.status.baselineLowDate ?? "",
          ),
        )
        .slice(0, 12);
    }

    return data.features
      .filter(
        feature =>
          feature.name.toLowerCase().includes(query) ||
          feature.id.toLowerCase().includes(query),
      )
      .sort((left, right) => {
        const leftDate =
          left.status.baselineLowDate ?? left.status.baselineHighDate ?? "";
        const rightDate =
          right.status.baselineLowDate ?? right.status.baselineHighDate ?? "";
        return rightDate.localeCompare(leftDate);
      })
      .slice(0, 24);
  }, [data, search]);

  return (
    <div className="space-y-8">
      <section
        aria-labelledby="stable-releases-heading"
        className="rounded-2xl border border-white/10 bg-white/[0.035] p-5 sm:p-7"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2
              id="stable-releases-heading"
              className="text-2xl font-semibold"
            >
              Latest stable releases
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">
              Release versions and dates are sourced from the web-features
              dataset.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setRefreshVersion(version => version + 1)}
            disabled={isLoading}
            className="shrink-0 rounded-lg border border-cyan-200/20 bg-cyan-300/10 px-3 py-2 text-sm font-semibold text-cyan-100 transition-colors hover:bg-cyan-300/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300/50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {isLoading ? "Refreshing…" : "Refresh data"}
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-5 rounded-xl border border-rose-300/20 bg-rose-300/5 p-4 text-sm text-rose-200"
          >
            <p>
              Could not load the latest browser data: {error}
              {data && " Showing the previously loaded data."}
            </p>
            {!data && (
              <button
                type="button"
                onClick={() => setRefreshVersion(version => version + 1)}
                className="mt-3 rounded-lg border border-rose-200/20 px-3 py-1.5 font-semibold hover:bg-rose-200/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-200/50"
              >
                Try again
              </button>
            )}
          </div>
        )}

        {isLoading && !data ? (
          <p className="mt-6 text-sm text-slate-400" role="status">
            Loading current browser versions and Baseline features…
          </p>
        ) : data ? (
          <>
            <div className="mt-6 grid gap-4 md:grid-cols-3">
              {data.browsers.map(browser => (
                <article
                  key={browser.key}
                  className="rounded-xl border border-white/10 bg-slate-950/40 p-5"
                >
                  <p className="text-sm font-medium text-slate-400">
                    {browser.name}
                  </p>
                  <p className="mt-2 text-3xl font-semibold tracking-tight text-white">
                    {browser.version}
                  </p>
                  <p className="mt-2 text-sm text-slate-300">
                    Stable · {formatDate(browser.date)}
                  </p>
                  <a
                    href={browser.releaseNotes}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex rounded text-sm font-medium text-cyan-200 underline decoration-cyan-200/30 underline-offset-4 hover:text-cyan-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300/50"
                  >
                    Official release notes
                  </a>
                </article>
              ))}
            </div>
            {checkedAt && (
              <p className="mt-4 text-xs text-slate-500">
                Data feed checked {formatCheckedAt(checkedAt)}. Browser versions
                are major stable releases, not point-update build numbers.
              </p>
            )}
          </>
        ) : null}
      </section>

      <section
        aria-labelledby="baseline-features-heading"
        className="rounded-2xl border border-white/10 bg-white/[0.035] p-5 sm:p-7"
      >
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <h2
              id="baseline-features-heading"
              className="text-2xl font-semibold"
            >
              Baseline feature status
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-400">
              By default, showing features that became Baseline newly available
              in the last 30 days. Search to check other features.
            </p>
          </div>
          <label className="w-full md:max-w-sm">
            <span className="sr-only">Search web platform features</span>
            <input
              type="search"
              value={search}
              onChange={event => setSearch(event.target.value)}
              placeholder="Search a feature…"
              className="w-full rounded-lg border border-white/10 bg-slate-950/70 px-3 py-2.5 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-300/60 focus:ring-2 focus:ring-cyan-300/20"
            />
          </label>
        </div>

        {data && (
          <>
            <p aria-live="polite" className="mt-5 text-xs text-slate-500">
              {search.trim()
                ? `Showing up to 24 matching features from ${data.features.length.toLocaleString()} records.`
                : `${matchingFeatures.length} newly available ${
                    matchingFeatures.length === 1 ? "feature" : "features"
                  } in the current 30-day window.`}
            </p>
            {matchingFeatures.length > 0 ? (
              <div className="mt-4 grid gap-4 lg:grid-cols-2">
                {matchingFeatures.map(feature => {
                  const baselineDate =
                    feature.status.baselineLowDate ??
                    feature.status.baselineHighDate;
                  return (
                    <article
                      key={feature.id}
                      className="rounded-xl border border-white/10 bg-slate-950/40 p-5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <h3 className="text-lg font-semibold text-white">
                          {feature.name}
                        </h3>
                        <span
                          className={`rounded-full border px-2.5 py-1 text-xs font-medium ${
                            feature.discouragedReason
                              ? "border-amber-200/20 bg-amber-300/10 text-amber-100"
                              : baselineClass(feature.status.baseline)
                          }`}
                        >
                          {feature.discouragedReason
                            ? "Discouraged"
                            : baselineLabel(feature.status.baseline)}
                        </span>
                      </div>
                      {feature.description && (
                        <p className="mt-2 text-sm leading-relaxed text-slate-400">
                          {feature.description}
                        </p>
                      )}
                      {baselineDate && (
                        <p className="mt-3 text-xs text-slate-400">
                          {feature.status.baseline === "high"
                            ? "Widely available since"
                            : "Newly available since"}{" "}
                          {formatDate(baselineDate)}
                        </p>
                      )}
                      {feature.discouragedReason && (
                        <p className="mt-3 text-xs leading-relaxed text-amber-100/80">
                          {feature.discouragedReason}
                        </p>
                      )}
                      <dl className="mt-4 grid grid-cols-3 gap-3 border-t border-white/10 pt-4">
                        {BROWSER_KEYS.map(browserKey => (
                          <div key={browserKey}>
                            <dt className="text-xs text-slate-500">
                              {BROWSER_DETAILS[browserKey].name}
                            </dt>
                            <dd className="mt-1 font-mono text-sm text-slate-200">
                              {feature.status.support[browserKey] ?? "—"}
                            </dd>
                          </div>
                        ))}
                      </dl>
                      <p className="mt-3 text-xs text-slate-500">
                        First supported release per browser
                      </p>
                      <a
                        href={`https://developer.mozilla.org/en-US/search?q=${encodeURIComponent(feature.name)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-4 inline-flex rounded text-sm font-medium text-cyan-200 underline decoration-cyan-200/30 underline-offset-4 hover:text-cyan-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300/50"
                      >
                        Search MDN
                      </a>
                    </article>
                  );
                })}
              </div>
            ) : (
              <p className="mt-5 rounded-xl border border-white/10 bg-slate-950/40 p-5 text-sm text-slate-400">
                {search.trim()
                  ? "No matching feature found."
                  : "No new Baseline features were recorded in the last 30 days."}
              </p>
            )}
          </>
        )}
      </section>

      <aside className="rounded-xl border border-white/10 bg-white/[0.025] p-5 text-sm leading-relaxed text-slate-400">
        <p>
          Baseline statuses and browser support data are provided by the W3C
          WebDX Community Group&apos;s{" "}
          <a
            href="https://github.com/web-platform-dx/web-features"
            target="_blank"
            rel="noopener noreferrer"
            className="text-cyan-200 underline decoration-cyan-200/30 underline-offset-4 hover:text-cyan-100"
          >
            web-features dataset
          </a>
          . “Newly available” means support is present in the latest Baseline
          browsers; it does not guarantee support in older devices or
          non-Baseline browsers.
        </p>
      </aside>
    </div>
  );
}
