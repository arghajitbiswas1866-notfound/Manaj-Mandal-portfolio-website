
import React, { useMemo, useState } from "react";
import "./News.css";

const newsItems = [
  {
    id: 1,
    category: "Announcements",
    title: "Important Association Announcements",
    excerpt:
      "Updates and important announcements from the association will be published here.",
    date: "To be updated",
    image: "",
  },
  {
    id: 2,
    category: "Activities",
    title: "Association Activities and Initiatives",
    excerpt:
      "Read about the activities, initiatives and developments involving APGTWA.",
    date: "To be updated",
    image: "",
  },
  {
    id: 3,
    category: "Notices",
    title: "Official Notices and Updates",
    excerpt:
      "Find important notices and information shared for association members.",
    date: "To be updated",
    image: "",
  },
];

const categories = ["All", "Announcements", "Activities", "Notices"];

function News() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");

  const filteredNews = useMemo(() => {
    return newsItems.filter((item) => {
      const matchesCategory =
        activeCategory === "All" || item.category === activeCategory;

      const matchesSearch =
        item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.excerpt.toLowerCase().includes(searchTerm.toLowerCase());

      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, searchTerm]);

  return (
    <main className="news-page">
      <section className="news-hero">
        <div className="news-container">
          <span className="news-eyebrow">LATEST UPDATES</span>
          <h1>News & <span>Announcements</span></h1>
          <p>
            Stay informed about the latest news, announcements and activities
            from APGTWA.
          </p>
          <div className="news-breadcrumb">Home / News</div>
        </div>
      </section>

      <section className="news-section">
        <div className="news-container">
          <div className="news-heading">
            <div>
              <span className="news-eyebrow">FROM THE ASSOCIATION</span>
              <h2>Latest Updates</h2>
            </div>

            <span className="news-count">
              {filteredNews.length} {filteredNews.length === 1 ? "item" : "items"}
            </span>
          </div>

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
              onChange={(event) => setSearchTerm(event.target.value)}
              aria-label="Search news"
            />
          </div>

          {filteredNews.length > 0 ? (
            <div className="news-grid">
              {filteredNews.map((item) => (
                <article className="news-card" key={item.id}>
                  <div className="news-card-image">
                    {item.image ? (
                      <img src={item.image} alt="" />
                    ) : (
                      <span>APGTWA</span>
                    )}
                  </div>

                  <div className="news-card-content">
                    <div className="news-card-meta">
                      <span>{item.category}</span>
                      <time>{item.date}</time>
                    </div>

                    <h3>{item.title}</h3>
                    <p>{item.excerpt}</p>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="news-empty">
              <h3>No news found</h3>
              <p>Try another search term or select a different category.</p>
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

          <p className="news-placeholder-note">
            These are sample entries for layout development. Replace them with
            verified APGTWA updates before publication.
          </p>
        </div>
      </section>
    </main>
  );
}

export default News;
