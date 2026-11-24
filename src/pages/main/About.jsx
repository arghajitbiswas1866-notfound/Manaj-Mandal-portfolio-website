import { Link } from "react-router-dom";
import "./About.css";

const objectives = [
  { n: "01", title: "Teacher Welfare", text: "Promote the welfare, dignity and professional interests of postgraduate teachers." },
  { n: "02", title: "Collective Representation", text: "Provide a common platform to represent teachers' concerns and interests." },
  { n: "03", title: "Professional Development", text: "Encourage professional growth, knowledge sharing and academic excellence." },
  { n: "04", title: "Unity and Cooperation", text: "Strengthen unity and cooperation among postgraduate teachers." },
];

export default function About() {
  return (
    <div className="about-page">
      <section className="about-hero">
        <div className="about-container">
          <p className="about-eyebrow">About · <Link to="/">Home</Link> / APGTWA</p>
          <h1>Teachers, <em>together.</em></h1>
          <p className="about-lede">
            A collective platform for the welfare, representation and
            professional interests of postgraduate teachers in West Bengal.
          </p>
        </div>
      </section>

      <section className="about-section">
        <div className="about-container about-intro-grid">
          <h2>A platform for unity, welfare and representation.</h2>
          <div className="about-intro-text">
            <p>
              The All Post Graduate Teachers' Welfare Association (APGTWA) is
              focused on the welfare and professional interests of postgraduate
              teachers in West Bengal.
            </p>
            <p>
              Through collective representation, communication and cooperation,
              the association provides a common platform for addressing issues
              concerning its members.
            </p>
          </div>
        </div>
      </section>

      <section className="about-section about-dark">
        <div className="about-container vision-grid">
          <article>
            <span>Vision</span>
            <p>A united and respected community of postgraduate teachers where professional dignity, welfare and academic excellence are valued.</p>
          </article>
          <article>
            <span>Mission</span>
            <p>To provide a platform for communication, cooperation and collective representation, working towards the interests of postgraduate teachers.</p>
          </article>
        </div>
      </section>

      <section className="about-section">
        <div className="about-container">
          <h2 className="about-h2">Our objectives</h2>
          <ol className="objectives">
            {objectives.map((o) => (
              <li key={o.n}>
                <span className="obj-n">{o.n}</span>
                <h3>{o.title}</h3>
                <p>{o.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="about-cta">
        <div className="about-container about-cta-inner">
          <h2>Stronger together.</h2>
          <Link to="/contact" className="about-cta-button">Contact APGTWA</Link>
        </div>
      </section>
    </div>
  );
}
