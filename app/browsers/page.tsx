import type { Metadata } from "next";
import Link from "next/link";
import BrowserTracker from "./tracker";

export const metadata: Metadata = {
  title: "Browser Versions & Baseline | Frontend Committee",
  description:
    "Track stable Chrome, Firefox, and Safari releases, recent Baseline features, and browser support versions.",
};

export default function BrowsersPage() {
  return (
    <main className="min-h-screen px-4 py-10 text-white sm:px-6 sm:py-16">
      <div className="mx-auto max-w-6xl">
        <Link
          href="/#browsers"
          className="mb-8 inline-flex rounded-lg text-sm text-slate-300 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
        >
          ← Back to resources
        </Link>
        <header className="mb-10 max-w-3xl">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-cyan-300">
            Browser support
          </p>
          <h1 className="mb-4 text-4xl font-bold tracking-tight sm:text-5xl">
            Browser Versions &amp; Baseline
          </h1>
          <p className="text-base leading-relaxed text-slate-300 sm:text-lg">
            Check current stable releases and see which web platform features
            have recently become Baseline across browsers.
          </p>
        </header>
        <BrowserTracker />
      </div>
    </main>
  );
}
