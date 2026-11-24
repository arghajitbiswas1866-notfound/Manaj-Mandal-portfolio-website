
import { Link } from "react-router-dom";
import "./NewsCard.css";

export default function NewsCard({ news }) {
  if (!news) return null;

  return (
    <article className="news-card">
      <Link
        to={`/news/${news.id}`}
        className="news-card-image"
        aria-label={`Read ${news.title}`}
      >
        {news.image ? (
          <img src={news.image} alt={news.title} />
        ) : (
          <div className="news-image-placeholder">
            <span>APGTWA</span>
          </div>
        )}
      </Link>

      <div className="news-card-content">
        <div className="news-card-meta">
          <span className="news-card-category">
            {news.category || "Updates"}
          </span>

          {news.date && <span>{news.date}</span>}
        </div>

        <h3>
          <Link to={`/news/${news.id}`}>
            {news.title}
          </Link>
        </h3>

        <p>{news.excerpt || "Read the latest update from APGTWA."}</p>

        <Link to={`/news/${news.id}`} className="news-card-link">
          Read More <span>→</span>
        </Link>
      </div>
    </article>
  );
}
