
import { useMemo, useState } from "react";
import "./NewsManagement.css";

const initialNews = [
  {
    id: 1,
    title: "APGTWA Announces Its Latest Association Updates",
    category: "Association News",
    date: "24 Nov 2026",
    status: "Published",
  },
  {
    id: 2,
    title: "Upcoming Association Meeting and Discussion",
    category: "Announcements",
    date: "22 Nov 2026",
    status: "Scheduled",
  },
  {
    id: 3,
    title: "Important Update for Members and Stakeholders",
    category: "General Updates",
    date: "20 Nov 2026",
    status: "Draft",
  },
  {
    id: 4,
    title: "APGTWA Community Development Initiative",
    category: "Association News",
    date: "18 Nov 2026",
    status: "Published",
  },
];

export default function NewsManagement() {
  const [news, setNews] = useState(initialNews);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const filteredNews = useMemo(() => {
    return news.filter((item) => {
      const matchesSearch =
        item.title.toLowerCase().includes(search.toLowerCase()) ||
        item.category.toLowerCase().includes(search.toLowerCase());

      const matchesFilter =
        filter === "All" || item.status === filter;

      return matchesSearch && matchesFilter;
    });
  }, [news, search, filter]);

  const publishedCount = news.filter(
    (item) => item.status === "Published"
  ).length;

  const draftCount = news.filter(
    (item) => item.status === "Draft"
  ).length;

  const scheduledCount = news.filter(
    (item) => item.status === "Scheduled"
  ).length;

  const handleDelete = (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this news article?"
    );

    if (confirmed) {
      setNews((previous) =>
        previous.filter((item) => item.id !== id)
      );
    }
  };

  return (
    <div className="news-management">
      <div className="news-page-header">
        <div>
          <span className="admin-breadcrumb">
            Admin Panel / Content Management
          </span>
          <h1>News & Updates</h1>
          <p>
            Create, manage and publish APGTWA news and announcements.
          </p>
        </div>

        <button className="news-add-button" type="button">
          <span>＋</span> Add New Article
        </button>
      </div>

      <div className="news-stats-grid">
        <div className="news-stat-card">
          <span>Total Articles</span>
          <h2>{news.length.toString().padStart(2, "0")}</h2>
          <small>All news articles</small>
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

        <div className="news-stat-card">
          <span>Scheduled</span>
          <h2>{scheduledCount.toString().padStart(2, "0")}</h2>
          <small>Awaiting publication</small>
        </div>
      </div>

      <div className="news-content-card">
        <div className="news-toolbar">
          <div>
            <h2>All Articles</h2>
            <p>Manage your website's news and announcements.</p>
          </div>

          <div className="news-filters">
            <input
              type="search"
              placeholder="Search articles..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />

            <select
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
            >
              <option value="All">All Status</option>
              <option value="Published">Published</option>
              <option value="Draft">Draft</option>
              <option value="Scheduled">Scheduled</option>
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
              {filteredNews.length > 0 ? (
                filteredNews.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <div className="news-article-title">
                        {item.title}
                      </div>
                      <span className="news-article-id">
                        Article #{item.id}
                      </span>
                    </td>

                    <td>{item.category}</td>
                    <td>{item.date}</td>

                    <td>
                      <span
                        className={`news-status ${item.status.toLowerCase()}`}
                      >
                        {item.status}
                      </span>
                    </td>

                    <td>
                      <div className="news-row-actions">
                        <button type="button" title="Edit article">
                          Edit
                        </button>
                        <button
                          type="button"
                          className="news-delete-button"
                          title="Delete article"
                          onClick={() => handleDelete(item.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="news-empty-state">
                    No articles found.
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
    </div>
  );
}
