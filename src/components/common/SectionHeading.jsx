
import "./SectionHeading.css";

export default function SectionHeading({
  eyebrow,
  title,
  description,
  centered = false,
}) {
  return (
    <div
      className={`section-heading ${centered ? "section-heading-centered" : ""}`}
    >
      {eyebrow && <span className="section-eyebrow">{eyebrow}</span>}

      <h2>{title}</h2>

      {description && <p>{description}</p>}
    </div>
  );
}
