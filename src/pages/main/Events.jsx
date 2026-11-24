
import React, { useMemo, useState } from "react";
import "./Events.css";

const events = [
  {
    id: 1,
    title: "Association Meetings",
    category: "Meetings",
    date: "To be announced",
    location: "To be announced",
    status: "Upcoming",
    description:
      "Information about upcoming official meetings will be published here.",
  },
  {
    id: 2,
    title: "Member Interaction Programme",
    category: "Programmes",
    date: "To be announced",
    location: "To be announced",
    status: "Upcoming",
    description:
      "Details about member interaction programmes and activities will be shared here.",
  },
  {
    id: 3,
    title: "Past Association Activities",
    category: "Activities",
    date: "To be updated",
    location: "To be updated",
    status: "Past",
    description:
      "Information and highlights from previous association activities will appear here.",
  },
];

const filters = ["All", "Upcoming", "Past"];

function Events() {
  const [activeFilter, setActiveFilter] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");

  const filteredEvents = useMemo(() => {
    return events.filter((event) => {
      const matchesFilter =
        activeFilter === "All" || event.status === activeFilter;

      const matchesSearch =
        event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        event.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        event.category.toLowerCase().includes(searchTerm.toLowerCase());

      return matchesFilter && matchesSearch;
    });
  }, [activeFilter, searchTerm]);

  return (
    <main className="events-page">
      <section className="events-hero">
        <div className="events-container">
          <span className="events-eyebrow">APGTWA ACTIVITIES</span>
          <h1>Events & <span>Programmes</span></h1>
          <p>
            Discover association meetings, programmes, activities and
            important events.
          </p>
          <div className="events-breadcrumb">Home / Events</div>
        </div>
      </section>

      <section className="events-section">
        <div className="events-container">
          <div className="events-heading">
            <div>
              <span className="events-eyebrow">OUR ACTIVITIES</span>
              <h2>Explore Events</h2>
              <p>
                Stay connected with the activities and programmes of APGTWA.
              </p>
            </div>

            <span className="events-count">
              {filteredEvents.length}{" "}
              {filteredEvents.length === 1 ? "event" : "events"}
            </span>
          </div>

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
              onChange={(event) => setSearchTerm(event.target.value)}
              aria-label="Search events"
            />
          </div>

          {filteredEvents.length > 0 ? (
            <div className="events-grid">
              {filteredEvents.map((event) => (
                <article className="event-card" key={event.id}>
                  <div className="event-card-top">
                    <span className="event-category">
                      {event.category}
                    </span>

                    <span
                      className={
                        event.status === "Upcoming"
                          ? "event-status upcoming"
                          : "event-status past"
                      }
                    >
                      {event.status}
                    </span>
                  </div>

                  <h3>{event.title}</h3>
                  <p className="event-description">
                    {event.description}
                  </p>

                  <div className="event-details">
                    <div>
                      <span>Date</span>
                      <strong>{event.date}</strong>
                    </div>

                    <div>
                      <span>Location</span>
                      <strong>{event.location}</strong>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="events-empty">
              <h3>No events found</h3>
              <p>Try changing your search or selected filter.</p>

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

          <p className="events-note">
            Event information shown here is temporary sample content.
            Official dates, locations and details must be verified before
            publication.
          </p>
        </div>
      </section>
    </main>
  );
}

export default Events;
