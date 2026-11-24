import { Link } from "react-router-dom";
import "./Home.css";

// Replace these with real data (or fetch from your admin dashboard)
const pillars = [
  { n: "01", title: "Teacher welfare", text: "Dignity, security and fair treatment for every postgraduate teacher in the state." },
  { n: "02", title: "A collective voice", text: "One common platform to carry teachers' concerns to those who decide." },
  { n: "03", title: "Professional growth", text: "Knowledge sharing and academic excellence, built through unity." },
];

const news = [
  { date: "Latest", tag: "Announcement", title: "Official announcements from APGTWA", text: "Important notices, decisions and updates from the association." },
  { date: "Ongoing", tag: "Association", title: "Activities and initiatives for teacher welfare", text: "What the association is working on, in the open." },
];

const events = [
  { day: "TBA", title: "Association programmes", place: "Details will be announced" },
  { day: "TBA", title: "Meetings and activities", place: "Details will be announced" },
];

export default function Home() {
  return (
    <div className="home">
      {/* HERO */}
      <section className="hero">
        <div className="wrap hero-grid">
          <div className="hero-copy">
            <p className="kicker">All Post Graduate Teachers' Welfare Association</p>
            <h1>
              A stronger voice <em>for the</em> people who teach.
            </h1>
            <p className="hero-lede">
              Working together for the dignity, welfare and professional
              interests of postgraduate teachers across West Bengal.
            </p>
            <div className="hero-actions">
              <Link to="/about" className="btn btn-solid">Know the association</Link>
              <Link to="/news" className="btn btn-line">Latest updates</Link>
            </div>
          </div>

          <figure className="hero-figure">
            <div className="hero-frame">
              <img
                src="/images/president.jpg"
                alt="Manaj Mandal"
                onError={(e) => { e.currentTarget.style.display = "none"; }}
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
            <span key={i}>Welfare ✺ Representation ✺ Dignity ✺ Unity ✺ Growth ✺ Welfare ✺ Representation ✺ Dignity ✺ Unity ✺ Growth ✺</span>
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
          <p className="kicker kicker-light">A message from the president</p>
          <blockquote>
            “Teachers hold up the future of this state. Our work is to make sure
            they are heard, respected and never alone.”
          </blockquote>
          <p className="message-sign">— Manaj Mandal <span>(replace with the president's own words)</span></p>
        </div>
      </section>

      {/* NEWS + EVENTS */}
      <section className="block">
        <div className="wrap split">
          <div>
            <div className="row-head">
              <h2>News</h2>
              <Link to="/news" className="more">All news →</Link>
            </div>
            {news.map((n, i) => (
              <Link to="/news" className="news-row" key={i}>
                <span className="news-date">{n.date}</span>
                <div>
                  <span className="tag">{n.tag}</span>
                  <h3>{n.title}</h3>
                  <p>{n.text}</p>
                </div>
                <span className="arrow">↗</span>
              </Link>
            ))}
          </div>

          <aside className="events-box">
            <div className="row-head">
              <h2>Events</h2>
              <Link to="/events" className="more">All →</Link>
            </div>
            {events.map((e, i) => (
              <Link to="/events" className="event-row" key={i}>
                <span className="event-day">{e.day}</span>
                <div>
                  <h3>{e.title}</h3>
                  <p>{e.place}</p>
                </div>
              </Link>
            ))}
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
          <Link to="/contact" className="btn btn-solid btn-lg">Contact the association</Link>
        </div>
      </section>
    </div>
  );
}
