
import { useCallback, useEffect, useMemo, useState } from "react";
import "./NewsManagement.css";

import { API_URL } from "../../../lib/api";
import { supabase } from "../../../lib/supabaseClient";
import NewsArticleForm from "./NewsArticleForm";

export default function NewsManagement() {
  const [news, setNews] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [deletingId, setDeletingId] = useState(null);
  const [showArticleForm, setShowArticleForm] = useState(false);
  const [savingArticle, setSavingArticle] = useState(false);

  // Holds the article currently being edited.
  // null means a new article is being created.
  const [editingArticle, setEditingArticle] = useState(null);

  // Get administrator access token
  const getAccessToken = useCallback(async () => {
    const {
      data: { session },
      error,
    } = await supabase.auth.getSession();

    if (error || !session?.access_token) {
      throw new Error(
        "Your session has expired. Please log in again."
      );
    }

    return session.access_token;
  }, []);

  // Fetch news from FastAPI
  const fetchNews = useCallback(async () => {
    try {
      const token = await getAccessToken();

      const response = await fetch(
        `${API_URL}/api/news/admin`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        const result = await response.json().catch(() => ({}));

        throw new Error(
          result.detail || "Unable to load news articles."
        );
      }

      const data = await response.json();

      setNews(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, [getAccessToken]);

  // Load news when page opens
  useEffect(() => {
    let active = true;
    const controller = new AbortController();

    async function loadNews() {
      try {
        const token = await getAccessToken();
        const response = await fetch(
          `${API_URL}/api/news/admin`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            signal: controller.signal,
          }
        );

        if (!response.ok) {
          const result = await response.json().catch(() => ({}));
          throw new Error(
            result.detail || "Unable to load news articles."
          );
        }

        const data = await response.json();

        if (active) {
          setNews(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        if (active && err.name !== "AbortError") {
          setError(err.message || "Something went wrong.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadNews();

    return () => {
      active = false;
      controller.abort();
    };
  }, [getAccessToken]);

  // Create or update an article
  const handleSaveNews = async (articleData) => {
    try {
      setSavingArticle(true);
      setError("");

      const token = await getAccessToken();
      const isEditing = Boolean(editingArticle);

      const url = isEditing
        ? `${API_URL}/api/news/admin/${editingArticle.id}`
        : `${API_URL}/api/news/admin`;

      const response = await fetch(url, {
        method: isEditing ? "PATCH" : "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(articleData),
      });

      if (!response.ok) {
        const result = await response.json().catch(() => ({}));

        throw new Error(
          result.detail ||
            (isEditing
              ? "Unable to update article."
              : "Unable to create article.")
        );
      }

      // Close the form after a successful save
      setShowArticleForm(false);
      setEditingArticle(null);

      // Refresh articles and database statistics
      setLoading(true);
      setError("");
      await fetchNews();
    } catch (err) {
      setError(err.message || "Unable to save article.");
      throw err;
    } finally {
      setSavingArticle(false);
    }
  };

  // Search and filter
  const filteredNews = useMemo(() => {
    return news.filter((item) => {
      const searchTerm = search.toLowerCase();

      const matchesSearch =
        item.title?.toLowerCase().includes(searchTerm) ||
        item.category?.toLowerCase().includes(searchTerm);

      const matchesFilter =
        filter === "All" ||
        item.status === filter.toLowerCase();

      return matchesSearch && matchesFilter;
    });
  }, [news, search, filter]);

  // Database statistics
  const publishedCount = news.filter(
    (item) => item.status === "published"
  ).length;

  const draftCount = news.filter(
    (item) => item.status === "draft"
  ).length;

  // Format date
  const formatDate = (date) => {
    if (!date) return "Not published";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // Open form for creating a new article
  const openCreateForm = () => {
    setEditingArticle(null);
    setShowArticleForm(true);
  };

  // Open form with existing article data
  const openEditForm = (item) => {
    setEditingArticle(item);
    setShowArticleForm(true);
  };

  // Close article form
  const closeArticleForm = () => {
    if (savingArticle) return;

    setShowArticleForm(false);
    setEditingArticle(null);
  };

  // Delete article
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this news article?"
    );

    if (!confirmed) return;

    try {
      setDeletingId(id);
      setError("");

      const token = await getAccessToken();

      const response = await fetch(
        `${API_URL}/api/news/admin/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        const result = await response.json().catch(() => ({}));

        throw new Error(
          result.detail || "Unable to delete this article."
        );
      }

      // Remove deleted article from the current list
      setNews((previous) =>
        previous.filter((item) => item.id !== id)
      );
    } catch (err) {
      setError(err.message || "Unable to delete article.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="news-management">

      {/* Page Header */}
      <div className="news-page-header">
        <div>
          <span className="admin-breadcrumb">
            Admin Panel / Content Management
          </span>

          <h1>News & Updates</h1>

          <p>
            Create, manage and publish Manaj Mandal news and announcements.
          </p>
        </div>

        <button
          className="news-add-button"
          type="button"
          onClick={openCreateForm}
        >
          <span>＋</span> Add New Article
        </button>
      </div>

      {/* Error Message */}
      {error && (
        <div className="news-error-message" role="alert">
          {error}

          <button
            type="button"
            onClick={fetchNews}
          >
            Retry
          </button>
        </div>
      )}

      {/* Statistics */}
      <div className="news-stats-grid">

        <div className="news-stat-card">
          <span>Total Articles</span>
          <h2>{news.length.toString().padStart(2, "0")}</h2>
          <small>All database articles</small>
        </div>

        <div className="news-stat-card">
          <span>Published</span>
          <h2>{publishedCount.toString().padStart(2, "0")}</h2>
          <small>Live on website</small>
        </div>

        <div className="news-stat-card">
          <span>Drafts</span>
          <h2>{draftCount.toString().padStart(2, "0")}</h2>
          <small>Unpublished articles</small>
        </div>

      </div>

      {/* Articles Table */}
      <div className="news-content-card">

        <div className="news-toolbar">
          <div>
            <h2>All Articles</h2>
            <p>
              Manage your website's news and announcements.
            </p>
          </div>

          <div className="news-filters">

            <input
              type="search"
              placeholder="Search articles..."
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
            />

            <select
              value={filter}
              onChange={(event) =>
                setFilter(event.target.value)
              }
            >
              <option value="All">All Status</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </select>

          </div>
        </div>

        <div className="news-table-wrapper">

          <table className="news-table">

            <thead>
              <tr>
                <th>ARTICLE</th>
                <th>CATEGORY</th>
                <th>DATE</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>

              {loading ? (
                <tr>
                  <td
                    colSpan="5"
                    className="news-empty-state"
                  >
                    Loading news articles...
                  </td>
                </tr>

              ) : filteredNews.length > 0 ? (

                filteredNews.map((item) => (
                  <tr key={item.id}>

                    <td>
                      <div className="news-article-title">
                        {item.title}
                      </div>

                      <span className="news-article-id">
                        Article #{String(item.id).slice(0, 8)}
                      </span>
                    </td>

                    <td>
                      {item.category || "Uncategorized"}
                    </td>

                    <td>
                      {formatDate(
                        item.published_at || item.created_at
                      )}
                    </td>

                    <td>
                      <span
                        className={`news-status ${item.status}`}
                      >
                        {item.status}
                      </span>
                    </td>

                    <td>
                      <div className="news-row-actions">

                        {/* Edit Button */}
                        <button
                          type="button"
                          onClick={() => openEditForm(item)}
                        >
                          Edit
                        </button>

                        {/* Delete Button */}
                        <button
                          type="button"
                          className="news-delete-button"
                          disabled={deletingId === item.id}
                          onClick={() => handleDelete(item.id)}
                        >
                          {deletingId === item.id
                            ? "Deleting..."
                            : "Delete"}
                        </button>

                      </div>
                    </td>

                  </tr>
                ))

              ) : (

                <tr>
                  <td
                    colSpan="5"
                    className="news-empty-state"
                  >
                    {news.length === 0
                      ? "No news articles have been added yet."
                      : "No articles match your search."}
                  </td>
                </tr>

              )}

            </tbody>

          </table>

        </div>

        <div className="news-table-footer">
          Showing {filteredNews.length} of {news.length} articles
        </div>

      </div>

      {/* Create / Edit Article Modal */}
      {showArticleForm && (
        <NewsArticleForm
          key={editingArticle?.id || "new-article"}
          initialData={editingArticle}
          onClose={closeArticleForm}
          onSubmit={handleSaveNews}
          saving={savingArticle}
        />
      )}

    </div>
  );
}
