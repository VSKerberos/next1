import type { Metadata } from "next";
import Link from "next/link";
import AdditionalTools from "./additional-tools";
import CssWorkbench from "./workbench";

export const metadata: Metadata = {
  title: "CSS & Accessibility Toolkit | Frontend Committee",
  description:
    "Generate CSS, check WCAG contrast, convert Base64, test regex, format JSON, and calculate responsive sizes.",
};

export default function CssWorkbenchPage() {
  return (
    <main className="min-h-screen px-4 py-10 text-white sm:px-6 sm:py-16">
      <div className="mx-auto max-w-6xl">
        <Link
          href="/#css"
          className="mb-8 inline-flex rounded-lg text-sm text-slate-300 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
        >
          ← Back to resources
        </Link>
        <header className="mb-10 max-w-3xl">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-cyan-300">
            Built-in frontend tools
          </p>
          <h1 className="mb-4 text-4xl font-bold tracking-tight sm:text-5xl">
            CSS &amp; Accessibility Toolkit
          </h1>
          <p className="text-base leading-relaxed text-slate-300 sm:text-lg">
            Create CSS effects, check color contrast, and calculate responsive
            sizes. Everything runs locally in your browser.
          </p>
        </header>
        <CssWorkbench />
        <AdditionalTools />
      </div>
    </main>
  );
}
