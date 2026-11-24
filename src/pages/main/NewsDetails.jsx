
import React from "react";
import { Link, useParams } from "react-router-dom";
import "./NewsDetails.css";

// Temporary sample data.
// Later, this will come from Supabase.
const newsArticles = [
  {
    id: "1",
    category: "Announcements",
    title: "Important Association Announcements",
    date: "To be updated",
    author: "APGTWA",
    image: "",
    content: [
      "Important announcements and official updates from APGTWA will be published on this page.",
      "Members will be able to access relevant information, notices and updates through this section.",
      "Please check this page regularly for verified information shared by the association.",
    ],
  },
  {
    id: "2",
    category: "Activities",
    title: "Association Activities and Initiatives",
    date: "To be updated",
    author: "APGTWA",
    image: "",
    content: [
      "This article section will provide information about activities and initiatives undertaken by APGTWA.",
      "Updates will be added here after they are officially confirmed by the association.",
    ],
  },
  {
    id: "3",
    category: "Notices",
    title: "Official Notices and Updates",
    date: "To be updated",
    author: "APGTWA",
    image: "",
    content: [
      "Official notices and important information for members will be available here.",
      "Members should refer to the published notice for accurate details and instructions.",
    ],
  },
];

function NewsDetails() {
  const { id } = useParams();

  const article = newsArticles.find(
    (item) => item.id === id
  );

  if (!article) {
    return (
      <main className="news-details-page">
        <section className="news-details-empty">
          <h1>Article Not Found</h1>
          <p>
            The news article you're looking for may have been removed
            or is currently unavailable.
          </p>
          <Link to="/news" className="news-back-button">
            Back to News
          </Link>
        </section>
      </main>
    );
  }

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
            {article.category}
          </span>

          <h1>{article.title}</h1>

          <div className="news-details-meta">
            <span>By {article.author}</span>
            <span>{article.date}</span>
          </div>
        </div>
      </section>

      <section className="news-details-content-section">
        <div className="news-details-container">
          <article className="news-article">
            {article.image && (
              <div className="news-article-image">
                <img src={article.image} alt={article.title} />
              </div>
            )}

            <div className="news-article-content">
              {article.content.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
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
