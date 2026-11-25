
import React, { useEffect, useMemo, useState } from "react";
import "./Resources.css";

const API_URL =
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

const categories = [
  "All",
  "Documents",
  "Notices",
  "Forms",
  "Guidelines",
];

function formatDate(dateString) {
  if (!dateString) return "Date unavailable";

  const date = new Date(dateString);

  if (Number.isNaN(date.getTime())) return "Date unavailable";

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getFileLabel(fileType, fileName) {
  const extension = fileName?.split(".").pop()?.toUpperCase();

  if (extension && extension.length <= 5) return extension;

  if (fileType?.includes("pdf")) return "PDF";
  if (fileType?.includes("word")) return "DOC";
  if (fileType?.includes("excel")) return "XLS";
  if (fileType?.includes("powerpoint")) return "PPT";

  return "FILE";
}

function Resources() {
  const [resources, setResources] = useState([]);
  const [activeCategory, setActiveCategory] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function fetchResources() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`${API_URL}/api/resources/`);

        if (!response.ok) {
          throw new Error("Unable to load resources. Please try again later.");
        }

        const data = await response.json();

        if (isMounted) {
          setResources(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || "Something went wrong while loading resources.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    fetchResources();

    return () => {
      isMounted = false;
    };
  }, []);

  const availableCategories = useMemo(() => {
    const actualCategories = [
      ...new Set(
        resources
          .map((resource) => resource.category?.trim())
          .filter(Boolean)
      ),
    ];

    return [
      "All",
      ...actualCategories.filter(
        (category) =>
          !categories.some(
            (preset) => preset.toLowerCase() === category.toLowerCase()
          )
      ),
      ...categories.slice(1).filter((category) =>
        actualCategories.some(
          (actual) => actual.toLowerCase() === category.toLowerCase()
        )
      ),
    ];
  }, [resources]);

  const filteredResources = useMemo(() => {
    const search = searchTerm.trim().toLowerCase();

    return resources.filter((resource) => {
      const matchesCategory =
        activeCategory === "All" ||
        resource.category?.toLowerCase() === activeCategory.toLowerCase();

      const matchesSearch =
        (resource.title || "").toLowerCase().includes(search) ||
        (resource.description || "").toLowerCase().includes(search) ||
        (resource.category || "").toLowerCase().includes(search) ||
        (resource.file_name || "").toLowerCase().includes(search);

      return matchesCategory && matchesSearch;
    });
  }, [resources, activeCategory, searchTerm]);

  return (
    <main className="resources-page">
      <section className="resources-hero">
        <div className="resources-container">
          <span className="resources-eyebrow">MEMBER INFORMATION</span>

          <h1>
            Documents & <span>Resources</span>
          </h1>

          <p>
            Access important documents, notices, forms and information
            published by the association.
          </p>

          <div className="resources-breadcrumb">
            Home / Resources
          </div>
        </div>
      </section>

      <section className="resources-section">
        <div className="resources-container">
          <div className="resources-heading">
            <div>
              <span className="resources-eyebrow">RESOURCE CENTRE</span>
              <h2>Explore Resources</h2>
              <p>
                Find useful information and downloadable materials in one place.
              </p>
            </div>

            <span className="resources-count">
              {filteredResources.length}{" "}
              {filteredResources.length === 1 ? "resource" : "resources"}
            </span>
          </div>

          {!loading && !error && resources.length > 0 && (
            <div className="resources-toolbar">
              <div className="resources-filters">
                {availableCategories.map((category) => (
                  <button
                    key={category}
                    type="button"
                    className={
                      activeCategory === category
                        ? "resources-filter active"
                        : "resources-filter"
                    }
                    onClick={() => setActiveCategory(category)}
                  >
                    {category}
                  </button>
                ))}
              </div>

              <input
                type="search"
                className="resources-search"
                placeholder="Search resources..."
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                aria-label="Search resources"
              />
            </div>
          )}

          {loading ? (
            <div className="resources-empty">
              <h3>Loading resources...</h3>
              <p>Please wait while we retrieve published documents.</p>
            </div>
          ) : error ? (
            <div className="resources-empty">
              <h3>Unable to load resources</h3>
              <p>{error}</p>

              <button
                type="button"
                onClick={() => window.location.reload()}
              >
                Try again
              </button>
            </div>
          ) : filteredResources.length > 0 ? (
            <div className="resources-grid">
              {filteredResources.map((resource) => (
                <article className="resource-card" key={resource.id}>
                  <div className="resource-card-icon">
                    <span>
                      {getFileLabel(resource.file_type, resource.file_name)}
                    </span>
                  </div>

                  <div className="resource-card-content">
                    <span className="resource-category">
                      {resource.category || "General"}
                    </span>

                    <h3>{resource.title}</h3>

                    <p>
                      {resource.description || "No description available."}
                    </p>

                    <div className="resource-card-footer">
                      <span>{formatDate(resource.created_at)}</span>

                      {resource.file_url ? (
                        <a
                          href={resource.file_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="resource-download"
                        >
                          Download ↗
                        </a>
                      ) : (
                        <span className="resource-unavailable">
                          File unavailable
                        </span>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="resources-empty">
              <h3>
                {resources.length === 0
                  ? "No resources published yet"
                  : "No resources found"}
              </h3>

              <p>
                {resources.length === 0
                  ? "Published association documents will appear here when available."
                  : "Try another search term or choose a different category."}
              </p>

              {resources.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setActiveCategory("All");
                    setSearchTerm("");
                  }}
                >
                  Clear filters
                </button>
              )}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

export default Resources;
