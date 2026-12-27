"use client";

import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";

type TermGroup = "all" | "a-c" | "d-h" | "i-z";

type GlossaryTerm = {
  title: string;
  category: string;
  description: string;
  group: Exclude<TermGroup, "all">;
};

const TERMS: GlossaryTerm[] = [
  {
    title: "ARIA",
    category: "A11y",
    description:
      "Accessible Rich Internet Applications — HTML attributes that define roles, states, and properties for assistive technologies.",
    group: "a-c",
  },
  {
    title: "Cascade Layers",
    category: "CSS",
    description:
      "Explicitly ordered CSS rule groups via @layer that control style precedence independently of selector specificity.",
    group: "a-c",
  },
  {
    title: "CLS (Layout Shift)",
    category: "Vitals",
    description:
      "Cumulative Layout Shift — a Core Web Vital measuring unexpected visual movement of page elements during load.",
    group: "a-c",
  },
  {
    title: "DOM",
    category: "Platform",
    description:
      "Document Object Model — the browser's live tree representation of HTML elements that JavaScript can query and mutate.",
    group: "d-h",
  },
  {
    title: "Event Loop",
    category: "JS",
    description:
      "The runtime mechanism coordinating the call stack, microtask queue, and callback queue for non-blocking execution.",
    group: "d-h",
  },
  {
    title: "Hydration",
    category: "SSR",
    description:
      "Attaching client-side JavaScript event listeners and state onto server-rendered HTML markup.",
    group: "d-h",
  },
  {
    title: "Shadow DOM",
    category: "Platform",
    description:
      "An encapsulated DOM subtree attached to an element, isolating its markup and CSS from the outer document.",
    group: "i-z",
  },
  {
    title: "Tree Shaking",
    category: "Build",
    description:
      "Dead-code elimination performed by bundlers to strip unused ES module exports from production bundles.",
    group: "i-z",
  },
  {
    title: "WebAssembly",
    category: "Runtime",
    description:
      "A portable binary instruction format that runs alongside JavaScript in browsers at near-native speed.",
    group: "i-z",
  },
];

const FILTERS: Array<{ label: string; value: TermGroup }> = [
  { label: "All Terms", value: "all" },
  { label: "A – C", value: "a-c" },
  { label: "D – H", value: "d-h" },
  { label: "I – Z", value: "i-z" },
];

const EXTERNAL_GLOSSARIES = [
  {
    title: "MDN Web Docs Glossary",
    description: "Definitions of common web development terms and browser APIs.",
    href: "https://developer.mozilla.org/en-US/docs/Glossary",
  },
  {
    title: "WHATWG Infra Terminology",
    description: "Foundational terminology used across web platform specifications.",
    href: "https://infra.spec.whatwg.org/",
  },
  {
    title: "CSS Values Glossary",
    description: "Definitions for CSS units, data types, and functional notation.",
    href: "https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_Values_and_Units",
  },
];

export default function GlossaryPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [activeFilter, setActiveFilter] = useState<TermGroup>("all");
  const [darkMode, setDarkMode] = useState(false);
  const [submitOpen, setSubmitOpen] = useState(false);
  const [submitSent, setSubmitSent] = useState(false);

  useEffect(() => {
    setDarkMode(window.localStorage.getItem("portal-theme") === "dark");
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
  }, [darkMode]);

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        document.getElementById("glossary-search")?.focus();
      }
    };
    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);

  const visibleTerms = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return TERMS.filter(term => {
      if (activeFilter !== "all" && term.group !== activeFilter) return false;
      if (!query) return true;
      return [term.title, term.category, term.description]
        .join(" ")
        .toLowerCase()
        .includes(query);
    });
  }, [activeFilter, searchTerm]);

  const getFilterCount = (value: TermGroup) =>
    value === "all"
      ? TERMS.length
      : TERMS.filter(term => term.group === value).length;

  const toggleTheme = () => {
    setDarkMode(current => {
      const next = !current;
      window.localStorage.setItem("portal-theme", next ? "dark" : "light");
      return next;
    });
  };

  const submitResource = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitSent(true);
  };

  return (
    <main className="portal-page min-h-screen">
      <header className="portal-header">
        <div className="portal-nav">
          <div className="nav-left">
            <Link href="/" className="brand" aria-label="Frontend Committee home">
              <span className="brand-mark">&lt;/&gt;</span>
              <span>Frontend Committee</span>
            </Link>
            <nav className="primary-nav" aria-label="Primary navigation">
              <Link href="/" className="nav-link">Directory</Link>
              <Link href="/roadmaps" className="nav-link">Roadmaps</Link>
              <Link href="/glossary" className="nav-link active">Glossary</Link>
            </nav>
          </div>
          <div className="nav-actions">
            <button type="button" className="icon-button" onClick={toggleTheme} aria-label="Toggle color theme">
              {darkMode ? "☀" : "☾"}
            </button>
            <button
              type="button"
              className="submit-button"
              onClick={() => {
                setSubmitSent(false);
                setSubmitOpen(true);
              }}
            >
              <span aria-hidden="true">＋</span>
              <span>Submit a resource</span>
            </button>
          </div>
        </div>
      </header>

      <div className="glossary-shell">
        <main className="glossary-main">
          <section className="glossary-hero" aria-labelledby="glossary-title">
            <h1 id="glossary-title">Web development glossary</h1>
            <p>
              Clear definitions of essential web platform terms, CSS value concepts,
              and frontend engineering technology.
            </p>
          </section>

          <div className="glossary-controls">
            <div className="glossary-search-row">
              <label className="search-box glossary-search" htmlFor="glossary-search">
                <span className="search-glyph" aria-hidden="true">⌕</span>
                <input
                  id="glossary-search"
                  type="search"
                  value={searchTerm}
                  onChange={event => setSearchTerm(event.target.value)}
                  placeholder="Search terms like ARIA, Hydration, Shadow DOM, CLS..."
                />
                <kbd>⌘K</kbd>
              </label>
              <span className="results-count">
                Showing {visibleTerms.length} terms
              </span>
            </div>
            <div className="filter-row" role="group" aria-label="Filter by letter group">
              {FILTERS.map(filter => (
                <button
                  key={filter.value}
                  type="button"
                  className={`filter-chip ${activeFilter === filter.value ? "active" : ""}`}
                  aria-pressed={activeFilter === filter.value}
                  onClick={() => setActiveFilter(filter.value)}
                >
                  <span>{filter.label}</span>
                  <span className="chip-count">{getFilterCount(filter.value)}</span>
                </button>
              ))}
            </div>
          </div>

          <section className="glossary-section" aria-labelledby="core-terminology-title">
            <div className="section-heading">
              <h2 id="core-terminology-title">Core Terminology</h2>
              <span>{String(visibleTerms.length).padStart(2, "0")}</span>
            </div>
            {visibleTerms.length > 0 ? (
              <div className="glossary-grid">
                {visibleTerms.map(term => (
                  <article className="term-card" key={term.title}>
                    <div className="term-card-heading">
                      <h3>{term.title}</h3>
                      <span>{term.category}</span>
                    </div>
                    <p>{term.description}</p>
                  </article>
                ))}
              </div>
            ) : (
              <p className="empty-state">No glossary terms match your search.</p>
            )}
          </section>

          <section className="glossary-section" aria-labelledby="external-glossary-title">
            <div className="section-heading">
              <h2 id="external-glossary-title">External Reference Glossaries</h2>
              <span>{String(EXTERNAL_GLOSSARIES.length).padStart(2, "0")}</span>
            </div>
            <div className="external-glossary-grid">
              {EXTERNAL_GLOSSARIES.map(glossary => (
                <a
                  key={glossary.title}
                  href={glossary.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="external-glossary-card"
                >
                  <div className="external-glossary-heading">
                    <h3>{glossary.title}</h3>
                    <span aria-hidden="true">↗</span>
                  </div>
                  <p>{glossary.description}</p>
                </a>
              ))}
            </div>
          </section>
        </main>
      </div>

      <footer className="portal-footer">
        <div>
          <strong>Frontend Committee</strong>
          <span>— Curated links for frontend developers.</span>
        </div>
        <nav aria-label="Footer navigation">
          <Link href="/roadmaps">Interactive Roadmaps</Link>
          <Link href="/glossary">Glossary</Link>
        </nav>
      </footer>

      {submitOpen && (
        <div
          className="modal-backdrop"
          role="presentation"
          onMouseDown={event => {
            if (event.target === event.currentTarget) setSubmitOpen(false);
          }}
        >
          <section className="submit-modal" role="dialog" aria-modal="true" aria-labelledby="submit-title">
            <div className="modal-heading">
              <h2 id="submit-title">Submit a resource</h2>
              <button type="button" onClick={() => setSubmitOpen(false)} aria-label="Close">×</button>
            </div>
            {submitSent ? (
              <div className="success-message">
                <strong>Thank you.</strong>
                <p>The resource has been submitted for review.</p>
                <button type="button" onClick={() => setSubmitOpen(false)}>Done</button>
              </div>
            ) : (
              <form onSubmit={submitResource}>
                <label>
                  Resource name
                  <input name="name" required placeholder="e.g. MDN Web Docs" />
                </label>
                <label>
                  URL
                  <input name="url" type="url" required placeholder="https://" />
                </label>
                <label>
                  Category
                  <select name="category" defaultValue="glossary">
                    <option value="glossary">Glossary</option>
                    <option value="css">CSS Resources</option>
                    <option value="javascript">JavaScript</option>
                  </select>
                </label>
                <button type="submit" className="submit-modal-button">Submit resource</button>
              </form>
            )}
          </section>
        </div>
      )}
    </main>
  );
}
