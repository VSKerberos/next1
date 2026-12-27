"use client";

import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";

type RoadmapCategory = "all" | "core" | "frameworks" | "types" | "quality";

type Roadmap = {
  title: string;
  milestones: number;
  description: string;
  category: Exclude<RoadmapCategory, "all">;
  categoryLabel: string;
  icon: string;
  href: string;
  keywords: string;
};

const ROADMAPS: Roadmap[] = [
  {
    title: "Frontend Developer",
    milestones: 12,
    description: "Complete frontend covering semantic HTML, modern CSS, JavaScript, Git, and build tooling.",
    category: "core",
    categoryLabel: "Core Frontend",
    icon: "WEB",
    href: "https://roadmap.sh/frontend",
    keywords: "frontend developer html css javascript git internet",
  },
  {
    title: "JavaScript Deep Dive",
    milestones: 9,
    description: "Execution context, async loop, loop, async/await, DOM APIs, and ES modules.",
    category: "core",
    categoryLabel: "Core Frontend",
    icon: "JS",
    href: "https://roadmap.sh/javascript",
    keywords: "javascript deep dive async dom closures prototypes",
  },
  {
    title: "React & Next.js Track",
    milestones: 10,
    description: "Component patterns, hooks, server rendering, routing, and state management.",
    category: "frameworks",
    categoryLabel: "Frameworks",
    icon: "⚛",
    href: "https://roadmap.sh/react",
    keywords: "react nextjs hooks server components routing state",
  },
  {
    title: "TypeScript Essentials",
    milestones: 8,
    description: "Type narrowing, generics, utility types, and strict compiler configurations.",
    category: "types",
    categoryLabel: "Types",
    icon: "TS",
    href: "https://roadmap.sh/typescript",
    keywords: "typescript generics narrowing utility types compiler",
  },
  {
    title: "CSS Architecture & Layout",
    milestones: 7,
    description: "CSS Grid, Subgrid, container queries, cascades, layers, and design tokens.",
    category: "core",
    categoryLabel: "Core Frontend",
    icon: "GRID",
    href: "https://roadmap.sh/css",
    keywords: "css architecture grid subgrid container queries tokens",
  },
  {
    title: "Web Performance & A11y",
    milestones: 8,
    description: "Core Web Vitals optimization, ARIA semantics, and keyboard navigation.",
    category: "quality",
    categoryLabel: "Quality",
    icon: "GA",
    href: "https://roadmap.sh/frontend-performance",
    keywords: "performance accessibility core web vitals aria keyboard",
  },
];

const FILTERS: Array<{ label: string; value: RoadmapCategory }> = [
  { label: "All Paths", value: "all" },
  { label: "Core Frontend", value: "core" },
  { label: "Frameworks & Types", value: "frameworks" },
  { label: "Performance & A11y", value: "quality" },
];

export default function RoadmapsPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [activeFilter, setActiveFilter] = useState<RoadmapCategory>("all");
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
        document.getElementById("roadmap-search")?.focus();
      }
    };
    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);

  const visibleRoadmaps = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return ROADMAPS.filter(roadmap => {
      if (
        activeFilter !== "all" &&
        activeFilter !== roadmap.category &&
        !(activeFilter === "frameworks" &&
          (roadmap.category === "frameworks" || roadmap.category === "types"))
      ) {
        return false;
      }

      if (!query) return true;
      return [
        roadmap.title,
        roadmap.description,
        roadmap.categoryLabel,
        roadmap.keywords,
      ].join(" ").toLowerCase().includes(query);
    });
  }, [activeFilter, searchTerm]);

  const getFilterCount = (value: RoadmapCategory) => {
    if (value === "all") return ROADMAPS.length;
    if (value === "frameworks") {
      return ROADMAPS.filter(
        roadmap =>
          roadmap.category === "frameworks" ||
          roadmap.category === "types",
      ).length;
    }
    return ROADMAPS.filter(roadmap => roadmap.category === value).length;
  };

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
              <Link href="/roadmaps" className="nav-link active">Roadmaps</Link>
              <Link href="/glossary" className="nav-link">Glossary</Link>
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

      <div className="roadmap-shell">
        <main className="roadmap-main">
          <section className="roadmap-hero" aria-labelledby="roadmap-title">
            <h1 id="roadmap-title">Interactive roadmaps</h1>
            <p>
              Choose a guide to explore structured learning paths, core curriculum milestones,
              and JavaScript ecosystem trends.
            </p>
          </section>

          <div className="roadmap-controls">
            <div className="roadmap-search-row">
              <label className="search-box roadmap-search" htmlFor="roadmap-search">
                <span className="search-glyph" aria-hidden="true">⌕</span>
                <input
                  id="roadmap-search"
                  type="search"
                  value={searchTerm}
                  onChange={event => setSearchTerm(event.target.value)}
                  placeholder="Search roadmaps by topic, framework, or skill..."
                />
                <kbd>⌘K</kbd>
              </label>
              <span className="results-count">
                Showing {visibleRoadmaps.length} learning paths
              </span>
            </div>

            <div className="filter-row" role="group" aria-label="Filter roadmaps">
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

          <a
            href="https://roadmap.sh/frontend"
            target="_blank"
            rel="noopener noreferrer"
            className="featured-roadmap"
          >
            <div className="featured-roadmap-content">
              <span className="featured-icon" aria-hidden="true">⇥</span>
              <div>
                <div className="featured-title-row">
                  <h2>roadmap.sh</h2>
                  <span>Featured Guide</span>
                </div>
                <p>
                  Explore visual, step-by-step community roadmaps for frontend, JavaScript,
                  TypeScript, React, and modern software development paths.
                </p>
              </div>
            </div>
            <span className="featured-action">Open roadmap.sh <span aria-hidden="true">↗</span></span>
          </a>

          <section className="learning-paths" aria-labelledby="learning-paths-title">
            <div className="section-heading">
              <h2 id="learning-paths-title">Curated Learning Paths</h2>
              <span>{String(visibleRoadmaps.length).padStart(2, "0")}</span>
            </div>

            {visibleRoadmaps.length > 0 ? (
              <div className="roadmap-grid">
                {visibleRoadmaps.map(roadmap => (
                  <a
                    key={roadmap.title}
                    href={roadmap.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="roadmap-card"
                  >
                    <div className="roadmap-card-main">
                      <span className="card-icon roadmap-card-icon" aria-hidden="true">{roadmap.icon}</span>
                      <div className="roadmap-card-title">
                        <h3>{roadmap.title}</h3>
                        <span>{roadmap.milestones} milestones</span>
                      </div>
                      <span className="open-icon" aria-hidden="true">↗</span>
                    </div>
                    <p>{roadmap.description}</p>
                    <span className="card-type">{roadmap.categoryLabel}</span>
                  </a>
                ))}
              </div>
            ) : (
              <p className="empty-state">No learning paths match your search.</p>
            )}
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
                  <input name="name" required placeholder="e.g. Frontend Roadmap" />
                </label>
                <label>
                  URL
                  <input name="url" type="url" required placeholder="https://" />
                </label>
                <label>
                  Category
                  <select name="category" defaultValue="roadmap">
                    <option value="roadmap">Roadmap</option>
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
