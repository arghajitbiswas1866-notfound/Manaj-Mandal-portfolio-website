
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { API_URL } from "../../lib/api";
import "./Home.css";
import manajMandalPic from "../../assets/manaj-mandal-portrait-crop.png";

const pillars = [
  {
    n: "01",
    title: "Teacher welfare",
    text: "Dignity, security and fair treatment for every postgraduate teacher in the state.",
  },
  {
    n: "02",
    title: "A collective voice",
    text: "One common platform to carry teachers' concerns to those who decide.",
  },
  {
    n: "03",
    title: "Professional growth",
    text: "Knowledge sharing and academic excellence, built through unity.",
  },
];

export default function Home() {
  const [news, setNews] = useState([]);
  const [events, setEvents] = useState([]);
  const [newsLoading, setNewsLoading] = useState(true);
  const [eventsLoading, setEventsLoading] = useState(true);
  const [newsError, setNewsError] = useState(false);
  const [eventsError, setEventsError] = useState(false);

  useEffect(() => {
    let active = true;

    const fetchHomeUpdates = async () => {
      try {
        const [newsResult, eventsResult] = await Promise.allSettled([
          fetch(`${API_URL}/api/news/`),
          fetch(`${API_URL}/api/events/`),
        ]);

        if (!active) return;

        // LATEST NEWS
        if (newsResult.status === "fulfilled" && newsResult.value.ok) {
          try {
            const newsData = await newsResult.value.json();

            if (active) {
              const latestNews = (Array.isArray(newsData) ? newsData : [])
                .sort(
                  (a, b) =>
                    new Date(b.published_at || b.created_at || 0) -
                    new Date(a.published_at || a.created_at || 0)
                )
                .slice(0, 2);

              setNews(latestNews);
            }
          } catch (error) {
            console.error("News loading error:", error);
            if (active) setNewsError(true);
          }
        } else if (active) {
          setNewsError(true);
        }

        // LATEST EVENTS
        if (eventsResult.status === "fulfilled" && eventsResult.value.ok) {
          try {
            const eventsData = await eventsResult.value.json();

            if (active) {
              const latestEvents = (Array.isArray(eventsData) ? eventsData : [])
                .sort(
                  (a, b) =>
                    new Date(b.event_date || 0) -
                    new Date(a.event_date || 0)
                )
                .slice(0, 2);

              setEvents(latestEvents);
            }
          } catch (error) {
            console.error("Events loading error:", error);
            if (active) setEventsError(true);
          }
        } else if (active) {
          setEventsError(true);
        }
      } catch (error) {
        console.error("Home updates loading error:", error);
      } finally {
        if (active) {
          setNewsLoading(false);
          setEventsLoading(false);
        }
      }
    };

    fetchHomeUpdates();

    return () => {
      active = false;
    };
  }, []);

  const formatNewsDate = (date) => {
    if (!date) return "Latest";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatEventDate = (date) => {
    if (!date) return "TBA";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
    });
  };

  return (
    <div className="home">
      {/* HERO */}
      <section className="hero">
        <div className="wrap hero-grid">
          <div className="hero-copy">
            <p className="kicker">
              All Post Graduate Teachers' Welfare Association
            </p>

            <h1>
              A stronger voice <em>for the</em> people who teach.
            </h1>

            <p className="hero-lede">
              Working together for the dignity, welfare and professional
              interests of postgraduate teachers across West Bengal.
            </p>

            <div className="hero-actions">
              <Link to="/about" className="btn btn-solid">
                Know the association
              </Link>

              <Link to="/news" className="btn btn-line">
                Latest updates
              </Link>
            </div>
          </div>

          <figure className="hero-figure">
            <div className="hero-frame">
              <img
                src={manajMandalPic}
                alt="Manaj Mandal"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
              <span className="hero-initial">M</span>
            </div>

            <figcaption>
              <strong>Manaj Mandal</strong>
              <span>President, APGTWA</span>
            </figcaption>
          </figure>
        </div>
      </section>

      {/* MARQUEE STRIP */}
      <div className="strip" aria-hidden="true">
        <div className="strip-track">
          {Array.from({ length: 2 }).map((_, i) => (
            <span key={i}>
              Welfare ✺ Representation ✺ Dignity ✺ Unity ✺ Growth ✺ Welfare ✺
              Representation ✺ Dignity ✺ Unity ✺ Growth ✺
            </span>
          ))}
        </div>
      </div>

      {/* PILLARS */}
      <section className="block">
        <div className="wrap">
          <div className="block-head">
            <p className="kicker">What we stand for</p>
            <h2>Three promises we keep returning to.</h2>
          </div>

          <ol className="pillars">
            {pillars.map((p) => (
              <li key={p.n}>
                <span className="pillar-n">{p.n}</span>
                <h3>{p.title}</h3>
                <p>{p.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* MESSAGE */}
      <section className="message">
        <div className="wrap message-grid">
          <p className="kicker kicker-light">
            A message from the president
          </p>

          <blockquote>
            “Teachers hold up the future of this state. Our work is to make sure
            they are heard, respected and never alone.”
          </blockquote>

          <p className="message-sign">
            — Manaj Mandal
          </p>
        </div>
      </section>

      {/* NEWS + EVENTS */}
      <section className="block">
        <div className="wrap split">
          {/* NEWS */}
          <div>
            <div className="row-head">
              <h2>News</h2>
              <Link to="/news" className="more">
                All news →
              </Link>
            </div>

            {newsLoading ? (
              <p>Loading latest news...</p>
            ) : newsError ? (
              <p>Latest news could not be loaded.</p>
            ) : news.length > 0 ? (
              news.map((n) => (
                <Link
                  to="/news"
                  className="news-row"
                  key={n.id}
                >
                  <span className="news-date">
                    {formatNewsDate(n.published_at || n.created_at)}
                  </span>

                  <div>
                    <span className="tag">
                      {n.category || "Announcement"}
                    </span>

                    <h3>{n.title}</h3>

                    <p>
                      {n.excerpt || "Read the latest update from the association."}
                    </p>
                  </div>

                  <span className="arrow">↗</span>
                </Link>
              ))
            ) : (
              <p>No published news available at the moment.</p>
            )}
          </div>

          {/* EVENTS */}
          <aside className="events-box">
            <div className="row-head">
              <h2>Events</h2>

              <Link to="/events" className="more">
                All →
              </Link>
            </div>

            {eventsLoading ? (
              <p>Loading latest events...</p>
            ) : eventsError ? (
              <p>Latest events could not be loaded.</p>
            ) : events.length > 0 ? (
              events.map((e) => (
                <Link
                  to="/events"
                  className="event-row"
                  key={e.id}
                >
                  <span className="event-day">
                    {formatEventDate(e.event_date)}
                  </span>

                  <div>
                    <h3>{e.title}</h3>
                    <p>{e.venue || e.address || "Venue to be announced"}</p>
                  </div>
                </Link>
              ))
            ) : (
              <p>No published events available at the moment.</p>
            )}
          </aside>
        </div>
      </section>

      {/* RESOURCES + GALLERY LINKS */}
      <section className="block block-alt">
        <div className="wrap tiles">
          <Link to="/resources" className="tile tile-dark">
            <p className="kicker kicker-light">Documents</p>
            <h2>Notices, forms &amp; guidelines</h2>
            <span className="tile-go">Open resources →</span>
          </Link>

          <Link to="/gallery" className="tile tile-accent">
            <p className="kicker kicker-light">Moments</p>
            <h2>The association in photographs</h2>
            <span className="tile-go">View gallery →</span>
          </Link>
        </div>
      </section>

      {/* CTA */}
      <section className="cta">
        <div className="wrap cta-inner">
          <h2>Have a concern? Let us hear it.</h2>

          <Link to="/contact" className="btn btn-solid btn-lg">
            Contact the association
          </Link>
        </div>
      </section>
    </div>
  );
}
