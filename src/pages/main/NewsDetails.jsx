
import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import "./NewsDetails.css";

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

function NewsDetails() {
  const { id } = useParams();

  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function fetchArticle() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`${API_URL}/api/news/`, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("Unable to load the article.");
        }

        const data = await response.json();

        const foundArticle = data.find(
          (item) =>
            String(item.id) === String(id) ||
            item.slug === id
        );

        setArticle(foundArticle || null);
      } catch (err) {
        if (err.name !== "AbortError") {
          console.error("Article fetch error:", err);
          setError(err.message || "Something went wrong.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchArticle();

    return () => controller.abort();
  }, [id]);

  if (loading) {
    return (
      <main className="news-details-page">
        <section className="news-details-empty">
          <h1>Loading article...</h1>
          <p>Please wait.</p>
        </section>
      </main>
    );
  }

  if (error || !article) {
    return (
      <main className="news-details-page">
        <section className="news-details-empty">
          <h1>
            {error ? "Unable to Load Article" : "Article Not Found"}
          </h1>

          <p>
            {error ||
              "This article may have been removed or is no longer available."}
          </p>

          <Link to="/news" className="news-back-button">
            Back to News
          </Link>
        </section>
      </main>
    );
  }

  const paragraphs = (article.content || "")
    .split(/\n+/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  return (
    <main className="news-details-page">
      <section className="news-details-hero">
        <div className="news-details-container">
          <div className="news-details-breadcrumb">
            <Link to="/">Home</Link>
            <span>/</span>
            <Link to="/news">News</Link>
            <span>/</span>
            <span>Article</span>
          </div>

          <span className="news-details-category">
            {article.category || "News"}
          </span>

          <h1>{article.title}</h1>

          <div className="news-details-meta">
            <span>
              {formatDate(
                article.published_at || article.created_at
              )}
            </span>
          </div>
        </div>
      </section>

      <section className="news-details-content-section">
        <div className="news-details-container">
          <article className="news-article">
            {article.cover_image_url && (
              <div className="news-article-image">
                <img
                  src={article.cover_image_url}
                  alt={article.title}
                />
              </div>
            )}

            <div className="news-article-content">
              {paragraphs.length > 0 ? (
                paragraphs.map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))
              ) : (
                <p>No article content is available.</p>
              )}
            </div>

            <div className="news-article-footer">
              <Link to="/news" className="news-back-button">
                ← Back to All News
              </Link>
            </div>
          </article>
        </div>
      </section>
    </main>
  );
}

export default NewsDetails;
