"use client";

import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import resources, { type Resource } from "../data/resources";

type SectionKey =
  | "css"
  | "javascript"
  | "engineering"
  | "browsers"
  | "videos";

const SECTION_CONFIG: Record<
  SectionKey,
  { title: string; shortTitle: string; icon: string }
> = {
  css: { title: "CSS Resources", shortTitle: "CSS Resources", icon: "{" },
  javascript: {
    title: "JavaScript Resources",
    shortTitle: "JavaScript",
    icon: "JS",
  },
  engineering: {
    title: "Engineering & Tech News",
    shortTitle: "Engineering & News",
    icon: "NE",
  },
  browsers: {
    title: "Browsers & Engines",
    shortTitle: "Browsers & Engines",
    icon: "GO",
  },
  videos: {
    title: "Video Channels",
    shortTitle: "Videos",
    icon: "▶",
  },
};

const FILTERS: Array<{
  label: string;
  value: "all" | SectionKey;
}> = [
  { label: "All Resources", value: "all" },
  { label: "CSS Resources", value: "css" },
  { label: "JavaScript", value: "javascript" },
  { label: "Engineering & News", value: "engineering" },
  { label: "Browsers & Engines", value: "browsers" },
  { label: "Videos", value: "videos" },
];

const CATEGORY_ICONS: Record<SectionKey, string[]> = {
  css: ["<>", "*", "#", "OK", "MD", "§"],
  javascript: ["JS", "MD", "⚛", "N", "ES", "TS"],
  engineering: ["▦", "◆", "☁", "GH", "UX", "DEV"],
  browsers: ["G", "M", "W3", "W", "C", "W3"],
  videos: ["▶", "YT", "▶", "▶", "N", "G"],
};

function getDomain(href: string) {
  if (href.startsWith("/")) return "frontend-committee";
  return new URL(href).hostname.replace(/^www\./, "");
}

function getType(section: Resource["section"]) {
  if (section === "css") return "Generator";
  if (section === "javascript") return "Reference";
  if (section === "engineering") return "Engineering";
  if (section === "browsers") return "Browser";
  if (section === "videos") return "Video";
  return "Resource";
}

export default function Home() {
  const [searchTerm, setSearchTerm] = useState("");
  const [activeFilter, setActiveFilter] = useState<"all" | SectionKey>("all");
  const [darkMode, setDarkMode] = useState(false);
  const [submitOpen, setSubmitOpen] = useState(false);
  const [submitSent, setSubmitSent] = useState(false);
  const [expandedSections, setExpandedSections] = useState<Set<SectionKey>>(new Set());

  useEffect(() => {
    const savedTheme = window.localStorage.getItem("portal-theme");
    const shouldUseDark = savedTheme === "dark";
    setDarkMode(shouldUseDark);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
  }, [darkMode]);

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        document.getElementById("resource-search")?.focus();
      }
    };
    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);

  const selectedResources = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return resources.filter(resource => {
      if (!["css", "javascript", "engineering", "browsers", "videos"].includes(resource.section)) {
        return false;
      }
      if (
        activeFilter !== "all" &&
        resource.section !== activeFilter
      ) {
        return false;
      }
      if (!query) return true;
      return [resource.title, resource.description, resource.section]
        .join(" ")
        .toLowerCase()
        .includes(query);
    });
  }, [activeFilter, searchTerm]);

  const sectionKeys = (["css", "javascript", "engineering", "browsers", "videos"] as SectionKey[]).filter(
    section =>
      activeFilter === "all" ||
      activeFilter === section,
  );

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

  const directoryResourceCount = resources.filter(resource =>
    ["css", "javascript", "engineering", "browsers", "videos"].includes(resource.section),
  ).length;

  const visibleCount =
    searchTerm || activeFilter !== "all"
      ? selectedResources.length
      : directoryResourceCount;

  const getFilterCount = (value: "all" | SectionKey) =>
    value === "all"
      ? directoryResourceCount
      : resources.filter(resource => resource.section === value).length;

  const toggleSectionExpanded = (section: SectionKey) => {
    setExpandedSections(current => {
      const next = new Set(current);
      if (next.has(section)) {
        next.delete(section);
      } else {
        next.add(section);
      }
      return next;
    });
  };

  return (
    <main id="top" className="portal-page min-h-screen">
      <header className="portal-header">
        <div className="portal-nav">
          <div className="nav-left">
            <Link href="/" className="brand" aria-label="Frontend Committee home">
              <span className="brand-mark">&lt;/&gt;</span>
              <span>Frontend Committee</span>
            </Link>
            <nav className="primary-nav" aria-label="Primary navigation">
              <Link href="#directory" className="nav-link active">Directory</Link>
              <Link href="/roadmaps" className="nav-link">Roadmaps</Link>
              <Link href="/glossary" className="nav-link">Glossary</Link>
            </nav>
          </div>
          <div className="nav-actions">
            <button
              type="button"
              className="icon-button"
              onClick={toggleTheme}
              aria-label="Toggle color theme"
            >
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

      <div className="portal-shell">
        <main id="directory" className="portal-main">
          <section className="hero" aria-labelledby="page-title">
            <h1 id="page-title">Curated links for<br />frontend engineers</h1>
            <p>
              Hand-picked engineering blogs, browser engine updates, CSS generators,
              and JavaScript references — all in one fast, searchable portal.
            </p>

            <div className="search-row">
              <label className="search-box" htmlFor="resource-search">
                <span className="search-glyph" aria-hidden="true">⌕</span>
                <input
                  id="resource-search"
                  type="search"
                  value={searchTerm}
                  onChange={event => setSearchTerm(event.target.value)}
                  placeholder="Search CSS generators, React docs, engineering blogs..."
                />
                <kbd>⌘K</kbd>
              </label>
              <span className="results-count">
                Showing {visibleCount} resources
              </span>
            </div>

            <div className="filter-row" role="group" aria-label="Filter resources">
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
          </section>

          <div className="resource-sections">
            {sectionKeys.map(section => {
              const allSectionResources =
                activeFilter === "all"
                  ? resources.filter(resource => resource.section === section)
                  : selectedResources.filter(resource => resource.section === section);

              const searchedSectionResources = searchTerm
                ? selectedResources.filter(resource => resource.section === section)
                : allSectionResources;

              const isExpanded =
                expandedSections.has(section) ||
                Boolean(searchTerm.trim());
              const visibleSectionResources = isExpanded
                ? searchedSectionResources
                : searchedSectionResources.slice(0, 6);

              if (visibleSectionResources.length === 0) return null;

              return (
                <section className="resource-section" key={section} id={section}>
                  <div className="section-heading">
                    <h2>{SECTION_CONFIG[section].title}</h2>
                    <span>
                      {String(searchedSectionResources.length).padStart(2, "0")}
                    </span>
                  </div>
                  <div className="card-grid">
                    {visibleSectionResources.map((resource, index) => (
                      resource.href.startsWith("/") ? (
                        <Link
                          href={resource.href}
                          className="resource-card"
                          key={resource.href}
                        >
                          <CardContent
                            resource={resource}
                            section={section}
                            icon={CATEGORY_ICONS[section][index % CATEGORY_ICONS[section].length]}
                          />
                        </Link>
                      ) : (
                        <a
                          href={resource.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="resource-card"
                          key={resource.href}
                        >
                          <CardContent
                            resource={resource}
                            section={section}
                            icon={CATEGORY_ICONS[section][index % CATEGORY_ICONS[section].length]}
                          />
                        </a>
                      )
                    ))}
                  </div>
                  {!searchTerm.trim() &&
                    searchedSectionResources.length > 6 && (
                      <button
                        type="button"
                        className="more-button"
                        aria-expanded={isExpanded}
                        onClick={() => toggleSectionExpanded(section)}
                      >
                        {isExpanded
                          ? "Show less"
                          : `Show ${searchedSectionResources.length - 6} more`}
                        <span aria-hidden="true">{isExpanded ? "↑" : "↓"}</span>
                      </button>
                    )}
                </section>
              );
            })}

            {selectedResources.length === 0 && (
              <p className="empty-state">
                No resources match your search. Try a broader term.
              </p>
            )}
          </div>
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
          <section
            className="submit-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="submit-title"
          >
            <div className="modal-heading">
              <h2 id="submit-title">Submit a resource</h2>
              <button type="button" onClick={() => setSubmitOpen(false)} aria-label="Close">
                ×
              </button>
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
                  <select name="category" defaultValue="css">
                    <option value="css">CSS Resources</option>
                    <option value="javascript">JavaScript</option>
                    <option value="engineering">Engineering & News</option>
                    <option value="browsers">Browsers & Engines</option>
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

function CardContent({
  resource,
  section,
  icon,
}: {
  resource: Resource;
  section: SectionKey;
  icon: string;
}) {
  return (
    <>
      <div className="card-top">
        <span className="card-icon" aria-hidden="true">{icon}</span>
        <div className="card-title">
          <h3>{resource.title}</h3>
          <span>{getDomain(resource.href)}</span>
        </div>
        <span className="open-icon" aria-hidden="true">↗</span>
      </div>
      <p>{resource.description}</p>
      <span className="card-type">{getType(section)}</span>
    </>
  );
}
