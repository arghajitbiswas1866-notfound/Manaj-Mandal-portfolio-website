
import { useEffect, useMemo, useState } from "react";
import { API_URL } from "../../lib/api";
import "./Events.css";

const filters = ["All", "Upcoming", "Past"];

function formatEventDate(dateValue, endDateValue) {
  if (!dateValue) return "Date to be announced";

  const startDate = new Date(dateValue);

  if (Number.isNaN(startDate.getTime())) {
    return "Date to be announced";
  }

  const options = {
    day: "numeric",
    month: "long",
    year: "numeric",
  };

  const formattedStart = startDate.toLocaleDateString("en-IN", options);

  if (!endDateValue) return formattedStart;

  const endDate = new Date(endDateValue);

  if (
    Number.isNaN(endDate.getTime()) ||
    startDate.toDateString() === endDate.toDateString()
  ) {
    return formattedStart;
  }

  return `${formattedStart} - ${endDate.toLocaleDateString(
    "en-IN",
    options
  )}`;
}

function getEventStatus(eventDate) {
  if (!eventDate) return "Upcoming";

  const date = new Date(eventDate);

  if (Number.isNaN(date.getTime())) return "Upcoming";

  return date.getTime() < Date.now() ? "Past" : "Upcoming";
}

function Events() {
  const [events, setEvents] = useState([]);
  const [activeFilter, setActiveFilter] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadEvents() {
      try {
        const response = await fetch(`${API_URL}/api/events/`, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("Unable to load events. Please try again.");
        }

        const data = await response.json();
        setEvents(Array.isArray(data) ? data : []);
      } catch (err) {
        if (err.name === "AbortError") return;

        console.error("Public events fetch error:", err);
        setError(
          err.message || "Something went wrong while loading events."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadEvents();

    return () => controller.abort();
  }, [reloadKey]);

  const filteredEvents = useMemo(() => {
    return events.filter((event) => {
      const status = getEventStatus(event.event_date);

      const matchesFilter =
        activeFilter === "All" || status === activeFilter;

      const searchValue = searchTerm.toLowerCase();

      const matchesSearch = [
        event.title,
        event.description,
        event.summary,
        event.category,
        event.venue,
        event.address,
      ].some((value) =>
        String(value || "").toLowerCase().includes(searchValue)
      );

      return matchesFilter && matchesSearch;
    });
  }, [events, activeFilter, searchTerm]);

  return (
    <main className="events-page">
      <section className="events-hero">
        <div className="events-container">
          <span className="events-eyebrow">
            MANAJ MANDAL ACTIVITIES
          </span>

          <h1>
            Events & <span>Programmes</span>
          </h1>

          <p>
            Discover association meetings, programmes, activities and
            important events.
          </p>

          <div className="events-breadcrumb">
            Home / Events
          </div>
        </div>
      </section>

      <section className="events-section">
        <div className="events-container">
          <div className="events-heading">
            <div>
              <span className="events-eyebrow">OUR ACTIVITIES</span>

              <h2>Explore Events</h2>

              <p>
                Stay connected with the activities and programmes of
                Manaj Mandal.
              </p>
            </div>

            {!loading && !error && (
              <span className="events-count">
                {filteredEvents.length}{" "}
                {filteredEvents.length === 1 ? "event" : "events"}
              </span>
            )}
          </div>

          {!loading && !error && events.length > 0 && (
            <div className="events-toolbar">
              <div className="events-filters">
                {filters.map((filter) => (
                  <button
                    type="button"
                    key={filter}
                    className={
                      activeFilter === filter
                        ? "events-filter active"
                        : "events-filter"
                    }
                    onClick={() => setActiveFilter(filter)}
                  >
                    {filter}
                  </button>
                ))}
              </div>

              <input
                type="search"
                className="events-search"
                placeholder="Search events..."
                value={searchTerm}
                onChange={(event) =>
                  setSearchTerm(event.target.value)
                }
                aria-label="Search events"
              />
            </div>
          )}

          {loading ? (
            <div className="events-empty">
              <h3>Loading events...</h3>
              <p>Please wait while we fetch the latest events.</p>
            </div>
          ) : error ? (
            <div className="events-empty">
              <h3>Unable to load events</h3>
              <p>{error}</p>

              <button
                type="button"
                onClick={() => setReloadKey((key) => key + 1)}
              >
                Try Again
              </button>
            </div>
          ) : events.length === 0 ? (
            <div className="events-empty">
              <h3>No published events yet</h3>
              <p>
                New events and programmes will appear here when
                they are published by the association.
              </p>
            </div>
          ) : filteredEvents.length > 0 ? (
            <div className="events-grid">
              {filteredEvents.map((event) => {
                const status = getEventStatus(event.event_date);

                return (
                  <article className="event-card" key={event.id}>
                    {event.cover_image_url && (
                      <div className="event-card-image">
                        <img
                          src={event.cover_image_url}
                          alt={event.title}
                          loading="lazy"
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                          }}
                        />
                      </div>
                    )}

                    <div className="event-card-top">
                      <span className="event-category">
                        {event.category || "Event"}
                      </span>

                      <span
                        className={
                          status === "Upcoming"
                            ? "event-status upcoming"
                            : "event-status past"
                        }
                      >
                        {status}
                      </span>
                    </div>

                    <h3>{event.title}</h3>

                    <p className="event-description">
                      {event.summary ||
                        event.description ||
                        "More information about this event will be available soon."}
                    </p>

                    <div className="event-details">
                      <div>
                        <span>Date</span>
                        <strong>
                          {formatEventDate(
                            event.event_date,
                            event.end_date
                          )}
                        </strong>
                      </div>

                      <div>
                        <span>Location</span>
                        <strong>
                          {event.venue ||
                            event.address ||
                            "To be announced"}
                        </strong>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="events-empty">
              <h3>No events found</h3>
              <p>
                Try changing your search or selected filter.
              </p>

              <button
                type="button"
                onClick={() => {
                  setActiveFilter("All");
                  setSearchTerm("");
                }}
              >
                Clear filters
              </button>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

export default Events;
