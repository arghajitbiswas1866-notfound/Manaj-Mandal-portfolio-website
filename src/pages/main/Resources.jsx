
import React, { useMemo, useState } from "react";
import "./Resources.css";

const resources = [
  {
    id: 1,
    title: "Official Association Documents",
    description:
      "Official documents and publications of the association.",
    category: "Documents",
    fileName: "",
    fileUrl: "",
    date: "To be updated",
  },
  {
    id: 2,
    title: "Important Notices & Circulars",
    description:
      "Important notices, circulars and announcements for members.",
    category: "Notices",
    fileName: "",
    fileUrl: "",
    date: "To be updated",
  },
  {
    id: 3,
    title: "Membership Forms",
    description:
      "Membership-related forms and application documents.",
    category: "Forms",
    fileName: "",
    fileUrl: "",
    date: "To be updated",
  },
  {
    id: 4,
    title: "Guidelines & Information",
    description:
      "Guidelines and useful information published by the association.",
    category: "Guidelines",
    fileName: "",
    fileUrl: "",
    date: "To be updated",
  },
];

const categories = [
  "All",
  "Documents",
  "Notices",
  "Forms",
  "Guidelines",
];

function Resources() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");

  const filteredResources = useMemo(() => {
    return resources.filter((resource) => {
      const matchesCategory =
        activeCategory === "All" ||
        resource.category === activeCategory;

      const matchesSearch =
        resource.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        resource.description.toLowerCase().includes(searchTerm.toLowerCase());

      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, searchTerm]);

  return (
    <main className="resources-page">
      <section className="resources-hero">
        <div className="resources-container">
          <span className="resources-eyebrow">MEMBER INFORMATION</span>
          <h1>Documents & <span>Resources</span></h1>
          <p>
            Access important documents, notices, forms and information
            published by APGTWA.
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

          <div className="resources-toolbar">
            <div className="resources-filters">
              {categories.map((category) => (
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

          {filteredResources.length > 0 ? (
            <div className="resources-grid">
              {filteredResources.map((resource) => (
                <article className="resource-card" key={resource.id}>
                  <div className="resource-card-icon">
                    <span>PDF</span>
                  </div>

                  <div className="resource-card-content">
                    <span className="resource-category">
                      {resource.category}
                    </span>

                    <h3>{resource.title}</h3>
                    <p>{resource.description}</p>

                    <div className="resource-card-footer">
                      <span>{resource.date}</span>

                      {resource.fileUrl ? (
                        <a
                          href={resource.fileUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="resource-download"
                        >
                          Download ↗
                        </a>
                      ) : (
                        <span className="resource-unavailable">
                          Coming soon
                        </span>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="resources-empty">
              <h3>No resources found</h3>
              <p>
                Try another search term or choose a different category.
              </p>

              <button
                type="button"
                onClick={() => {
                  setActiveCategory("All");
                  setSearchTerm("");
                }}
              >
                Clear filters
              </button>
            </div>
          )}

          <p className="resources-note">
            Resource entries are temporary placeholders. Only verified
            association documents should be uploaded and published.
          </p>
        </div>
      </section>
    </main>
  );
}

export default Resources;
