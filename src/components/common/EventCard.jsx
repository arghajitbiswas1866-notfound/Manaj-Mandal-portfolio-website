
import { Link } from "react-router-dom";
import "./EventCard.css";

export default function EventCard({ event }) {
  if (!event) return null;

  return (
    <article className="event-card">
      <div className="event-card-date">
        <span className="event-date-day">
          {event.day || "--"}
        </span>
        <span className="event-date-month">
          {event.month || "DATE"}
        </span>
      </div>

      <div className="event-card-content">
        <span className="event-card-category">
          {event.category || "Association Event"}
        </span>

        <h3>{event.title}</h3>

        <p className="event-card-description">
          {event.description || "More information about this event will be available soon."}
        </p>

        {event.location && (
          <p className="event-card-location">
            <span>Location:</span> {event.location}
          </p>
        )}

        <Link
          to={`/events/${event.id}`}
          className="event-card-link"
        >
          View Event <span>→</span>
        </Link>
      </div>
    </article>
  );
}
