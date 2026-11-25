
import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import "./News.css";

const API_URL =
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

function formatDate(date) {
  if (!date) return "Date unavailable";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Date unavailable";
  }

  return parsedDate.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function News() {
  const [newsItems, setNewsItems] = useState([]);
  const [activeCategory, setActiveCategory] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function fetchNews() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`${API_URL}/api/news/`, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("Unable to load news articles.");
        }

        const data = await response.json();

        if (!Array.isArray(data)) {
          throw new Error("Invalid news data received from the server.");
        }

        setNewsItems(data);
      } catch (err) {
        if (err.name !== "AbortError") {
          console.error("News fetch error:", err);
          setError(err.message || "Something went wrong.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchNews();

    return () => controller.abort();
  }, []);

  const categories = useMemo(() => {
    const availableCategories = [
      ...new Set(
        newsItems
          .map((item) => item.category)
          .filter((category) => category && category.trim())
      ),
    ];

    return ["All", ...availableCategories];
  }, [newsItems]);

  const filteredNews = useMemo(() => {
    return newsItems.filter((item) => {
      const matchesCategory =
        activeCategory === "All" ||
        item.category === activeCategory;

      const search = searchTerm.toLowerCase();

      const matchesSearch =
        (item.title || "").toLowerCase().includes(search) ||
        (item.excerpt || "").toLowerCase().includes(search);

      return matchesCategory && matchesSearch;
    });
  }, [newsItems, activeCategory, searchTerm]);

  return (
    <main className="news-page">
      <section className="news-hero">
        <div className="news-container">
          <span className="news-eyebrow">LATEST UPDATES</span>

          <h1>
            News & <span>Announcements</span>
          </h1>

          <p>
            Stay informed about the latest news, announcements and
            activities from Manaj Mandal.
          </p>

          <div className="news-breadcrumb">Home / News</div>
        </div>
      </section>

      <section className="news-section">
        <div className="news-container">
          <div className="news-heading">
            <div>
              <span className="news-eyebrow">
                FROM THE ASSOCIATION
              </span>
              <h2>Latest Updates</h2>
            </div>

            <span className="news-count">
              {filteredNews.length}{" "}
              {filteredNews.length === 1 ? "item" : "items"}
            </span>
          </div>

          {!loading && !error && newsItems.length > 0 && (
            <div className="news-toolbar">
              <div className="news-filters">
                {categories.map((category) => (
                  <button
                    key={category}
                    type="button"
                    className={
                      activeCategory === category
                        ? "news-filter active"
                        : "news-filter"
                    }
                    onClick={() => setActiveCategory(category)}
                  >
                    {category}
                  </button>
                ))}
              </div>

              <input
                type="search"
                className="news-search"
                placeholder="Search news..."
                value={searchTerm}
                onChange={(event) =>
                  setSearchTerm(event.target.value)
                }
                aria-label="Search news"
              />
            </div>
          )}

          {loading ? (
            <div className="news-empty">
              <h3>Loading news...</h3>
              <p>Please wait while we fetch the latest updates.</p>
            </div>
          ) : error ? (
            <div className="news-empty">
              <h3>Unable to load news</h3>
              <p>{error}</p>
              <button
                type="button"
                onClick={() => window.location.reload()}
              >
                Try Again
              </button>
            </div>
          ) : newsItems.length === 0 ? (
            <div className="news-empty">
              <h3>No news published yet</h3>
              <p>
                Please check back later for the latest updates
                from Manaj Mandal.
              </p>
            </div>
          ) : filteredNews.length > 0 ? (
            <div className="news-grid">
              {filteredNews.map((item) => (
                <Link
                  to={`/news/${item.id}`}
                  className="news-card-link"
                  key={item.id}
                >
                  <article className="news-card">
                    <div className="news-card-image">
                      {item.cover_image_url ? (
                        <img
                          src={item.cover_image_url}
                          alt={item.title || "News article"}
                          loading="lazy"
                        />
                      ) : (
                        <span>MANAJ MANDAL</span>
                      )}
                    </div>

                    <div className="news-card-content">
                      <div className="news-card-meta">
                        <span>
                          {item.category || "News"}
                        </span>

                        <time>
                          {formatDate(
                            item.published_at || item.created_at
                          )}
                        </time>
                      </div>

                      <h3>{item.title}</h3>

                      <p>
                        {item.excerpt || "Read the full article."}
                      </p>
                    </div>
                  </article>
                </Link>
              ))}
            </div>
          ) : (
            <div className="news-empty">
              <h3>No news found</h3>
              <p>
                Try another search term or select a different category.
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
        </div>
      </section>
    </main>
  );
}

export default News;
