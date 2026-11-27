
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  CalendarDays,
  Plus,
  Search,
  Pencil,
  Trash2,
  MapPin,
  Clock,
  ImagePlus,
  Upload,
  Eye,
  Send,
  FileText,
  CalendarCheck,
  CheckCircle2,
  Users,
  ArrowLeft,
} from "lucide-react";
import { API_URL } from "../../../lib/api";
import { supabase } from "../../../lib/supabaseClient";
import "./EventsManagement.css";

const emptyEvent = {
  title: "",
  summary: "",
  description: "",
  category: "Meeting",
  startDate: "",
  endDate: "",
  startTime: "",
  endTime: "",
  venue: "",
  address: "",
  contactName: "",
  contactPhone: "",
  registrationLink: "",
  image: "",
  status: "Draft",
};

function formatDate(dateString) {
  if (!dateString) return "Date not set";

  return new Date(`${dateString}T00:00:00`).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function formatTime(time) {
  if (!time) return "";

  const [hours, minutes] = time.split(":");
  const date = new Date();
  date.setHours(Number(hours), Number(minutes));

  return date.toLocaleTimeString("en-IN", {
    hour: "numeric",
    minute: "2-digit",
  });
}

function formatDateForInput(value) {
  if (!value) return "";

  const date = new Date(value);

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function formatTimeForInput(value) {
  if (!value) return "";

  const date = new Date(value);

  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");

  return `${hours}:${minutes}`;
}

function normalizeEvent(event) {
  return {
    id: event.id,
    title: event.title || "",
    summary: event.summary || "",
    description: event.description || "",
    category: event.category || "Meeting",
    startDate: formatDateForInput(event.event_date),
    endDate: formatDateForInput(event.end_date),
    startTime: formatTimeForInput(event.event_date),
    endTime: formatTimeForInput(event.end_date),
    venue: event.venue || "",
    address: event.address || "",
    contactName: event.contact_name || "",
    contactPhone: event.contact_phone || "",
    registrationLink: event.registration_link || "",
    image: event.cover_image_url || "",
    status:
      (event.status || "draft").charAt(0).toUpperCase() +
      (event.status || "draft").slice(1).toLowerCase(),
    createdAt: event.created_at,
  };
}

function slugify(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function toLocalISOString(date, time) {
  return new Date(`${date}T${time}:00`).toISOString();
}

function StatusBadge({ status }) {
  return (
    <span className={`event-status ${status.toLowerCase()}`}>
      <span className="event-status-dot" />
      {status}
    </span>
  );
}

async function getAdminToken() {
  const {
    data: { session },
    error,
  } = await supabase.auth.getSession();

  if (error) throw error;

  if (!session?.access_token) {
    throw new Error("Your administrator session has expired. Please log in again.");
  }

  return session.access_token;
}

async function apiRequest(path, options = {}) {
  const token = await getAdminToken();

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
  });

  const result = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      result.detail || result.message || "Something went wrong."
    );
  }

  return result;
}

async function uploadEventImage(file) {
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-");
  const filePath = `events/${crypto.randomUUID()}-${safeName}`;

  const { error } = await supabase.storage
    .from("website-media")
    .upload(filePath, file, {
      cacheControl: "3600",
      upsert: false,
    });

  if (error) throw error;

  const { data } = supabase.storage
    .from("website-media")
    .getPublicUrl(filePath);

  return data.publicUrl;
}

function EventEditor({ event, onClose, onSave }) {
  const [form, setForm] = useState(
    event ? { ...event } : { ...emptyEvent }
  );

  const [imageFile, setImageFile] = useState(null);
  const [imageError, setImageError] = useState("");
  const [error, setError] = useState("");
  const [preview, setPreview] = useState(false);
  const [saving, setSaving] = useState(false);

  const fileInputRef = useRef(null);

  const updateField = (name, value) => {
    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleImage = (file) => {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setImageError("Please select a valid image file.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setImageError("Image size must be less than 5 MB.");
      return;
    }

    setImageFile(file);
    updateField("image", URL.createObjectURL(file));
    setImageError("");
  };

  const validateForm = () => {
    if (
      !form.title.trim() ||
      !form.summary.trim() ||
      !form.description.trim() ||
      !form.startDate ||
      !form.startTime ||
      !form.venue.trim()
    ) {
      setError("Please complete all required fields.");
      return false;
    }

    if (form.endDate && form.endDate < form.startDate) {
      setError("The event end date cannot be before the start date.");
      return false;
    }

    if (
      form.endDate === form.startDate &&
      form.endTime &&
      form.startTime &&
      form.endTime < form.startTime
    ) {
      setError("The event end time cannot be before the start time.");
      return false;
    }

    if (
      form.registrationLink &&
      !/^https?:\/\//i.test(form.registrationLink)
    ) {
      setError("Registration link must begin with http:// or https://.");
      return false;
    }

    return true;
  };

  const submit = async (status) => {
    setError("");

    if (!validateForm()) return;

    try {
      setSaving(true);

      let imageUrl = form.image;

      if (imageFile) {
        imageUrl = await uploadEventImage(imageFile);
      }

      const data = {
        ...form,
        image: imageUrl,
        status,
      };

      await onSave(data);

    } catch (err) {
      console.error("Event save error:", err);
      setError(err.message || "Unable to save event.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="event-editor-page">
      <div className="event-editor-heading">
        <button
          type="button"
          className="event-back-button"
          onClick={onClose}
          disabled={saving}
        >
          <ArrowLeft size={17} />
          Back to Events
        </button>

        <div className="event-editor-title-row">
          <div>
            <span className="events-eyebrow">EVENT MANAGEMENT</span>
            <h1>{event ? "Edit Event" : "Create New Event"}</h1>
            <p>Add the event information and publish it on your website.</p>
          </div>

          <StatusBadge status={form.status || "Draft"} />
        </div>
      </div>

      {preview ? (
        <section className="event-preview-panel">
          <div className="event-preview-toolbar">
            <h2>Event Preview</h2>

            <button
              type="button"
              className="event-cancel-button"
              onClick={() => setPreview(false)}
            >
              <ArrowLeft size={15} />
              Back to editor
            </button>
          </div>

          {form.image && (
            <img
              src={form.image}
              alt={form.title || "Event cover"}
              className="event-preview-image"
            />
          )}

          <div className="event-preview-content">
            <span className="event-category">{form.category}</span>
            <h2>{form.title || "Your event title"}</h2>
            <p>{form.summary || "Your event summary will appear here."}</p>

            <div className="event-preview-meta">
              <span>
                <CalendarDays size={16} />
                {formatDate(form.startDate)}
              </span>

              <span>
                <Clock size={16} />
                {formatTime(form.startTime)}
              </span>

              <span>
                <MapPin size={16} />
                {form.venue || "Event venue"}
              </span>
            </div>

            <div className="event-preview-description">
              <h3>About this event</h3>
              <p>{form.description}</p>
            </div>
          </div>
        </section>
      ) : (
        <form
          className="event-editor-form"
          onSubmit={(e) => e.preventDefault()}
        >
          <div className="event-editor-main">
            <section className="event-form-card">
              <div className="event-form-card-heading">
                <span className="event-form-heading-icon">
                  <FileText size={18} />
                </span>

                <div>
                  <h2>Basic Information</h2>
                  <p>Enter the main details of your event.</p>
                </div>
              </div>

              <div className="event-form-group">
                <label htmlFor="event-title">Event Title *</label>
                <input
                  id="event-title"
                  value={form.title}
                  onChange={(e) => updateField("title", e.target.value)}
                  placeholder="Enter a clear event title"
                />
              </div>

              <div className="event-form-group">
                <label htmlFor="event-summary">Short Summary *</label>
                <textarea
                  id="event-summary"
                  rows={2}
                  maxLength={220}
                  value={form.summary}
                  onChange={(e) => updateField("summary", e.target.value)}
                  placeholder="Write a short introduction for the event card..."
                />

                <span className="event-field-hint">
                  {form.summary.length}/220 characters
                </span>
              </div>

              <div className="event-form-group">
                <label htmlFor="event-description">
                  Full Event Description *
                </label>

                <textarea
                  id="event-description"
                  rows={7}
                  value={form.description}
                  onChange={(e) =>
                    updateField("description", e.target.value)
                  }
                  placeholder="Write the complete event details..."
                />
              </div>

              <div className="event-form-group">
                <label htmlFor="event-category">Event Category</label>

                <select
                  id="event-category"
                  value={form.category}
                  onChange={(e) => updateField("category", e.target.value)}
                >
                  <option>Meeting</option>
                  <option>Workshop</option>
                  <option>Conference</option>
                  <option>Programme</option>
                  <option>Celebration</option>
                  <option>Community Event</option>
                  <option>Other</option>
                </select>
              </div>
            </section>

            <section className="event-form-card">
              <div className="event-form-card-heading">
                <span className="event-form-heading-icon">
                  <ImagePlus size={18} />
                </span>

                <div>
                  <h2>Event Cover Image</h2>
                  <p>Upload the main image visitors will see on the event card.</p>
                </div>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                hidden
                onChange={(e) => handleImage(e.target.files?.[0])}
              />

              {form.image ? (
                <div className="event-image-preview-box">
                  <img src={form.image} alt="Event cover preview" />

                  <div className="event-image-actions">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <Upload size={14} />
                      Change Image
                    </button>

                    <button
                      type="button"
                      className="remove"
                      onClick={() => {
                        updateField("image", "");
                        setImageFile(null);
                        setImageError("");

                        if (fileInputRef.current) {
                          fileInputRef.current.value = "";
                        }
                      }}
                    >
                      <Trash2 size={14} />
                      Remove
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  className="event-image-upload"
                  onClick={() => fileInputRef.current?.click()}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    handleImage(e.dataTransfer.files?.[0]);
                  }}
                >
                  <span className="event-upload-icon">
                    <Upload size={22} />
                  </span>

                  <strong>Click to upload or drag and drop</strong>
                  <span>PNG, JPG or WEBP · Maximum 5 MB</span>
                  <span className="event-upload-browse">Browse Images</span>
                </button>
              )}

              {imageError && (
                <p className="event-form-error">{imageError}</p>
              )}

              <p className="event-field-hint">
                A landscape image works best for event cards.
              </p>
            </section>

            <section className="event-form-card">
              <div className="event-form-card-heading">
                <span className="event-form-heading-icon">
                  <CalendarDays size={18} />
                </span>

                <div>
                  <h2>Date and Time</h2>
                  <p>Set the event schedule.</p>
                </div>
              </div>

              <div className="event-form-grid">
                <div className="event-form-group">
                  <label htmlFor="event-start-date">Start Date *</label>

                  <input
                    id="event-start-date"
                    type="date"
                    value={form.startDate}
                    onChange={(e) => updateField("startDate", e.target.value)}
                  />
                </div>

                <div className="event-form-group">
                  <label htmlFor="event-end-date">End Date</label>

                  <input
                    id="event-end-date"
                    type="date"
                    min={form.startDate || undefined}
                    value={form.endDate}
                    onChange={(e) => updateField("endDate", e.target.value)}
                  />
                </div>

                <div className="event-form-group">
                  <label htmlFor="event-start-time">Start Time *</label>

                  <input
                    id="event-start-time"
                    type="time"
                    value={form.startTime}
                    onChange={(e) => updateField("startTime", e.target.value)}
                  />
                </div>

                <div className="event-form-group">
                  <label htmlFor="event-end-time">End Time</label>

                  <input
                    id="event-end-time"
                    type="time"
                    value={form.endTime}
                    onChange={(e) => updateField("endTime", e.target.value)}
                  />
                </div>
              </div>
            </section>

            <section className="event-form-card">
              <div className="event-form-card-heading">
                <span className="event-form-heading-icon">
                  <MapPin size={18} />
                </span>

                <div>
                  <h2>Venue Information</h2>
                  <p>Tell visitors where the event will take place.</p>
                </div>
              </div>

              <div className="event-form-group">
                <label htmlFor="event-venue">Venue Name *</label>

                <input
                  id="event-venue"
                  value={form.venue}
                  onChange={(e) => updateField("venue", e.target.value)}
                  placeholder="Enter venue or location name"
                />
              </div>

              <div className="event-form-group">
                <label htmlFor="event-address">Full Address</label>

                <textarea
                  id="event-address"
                  rows={3}
                  value={form.address}
                  onChange={(e) => updateField("address", e.target.value)}
                  placeholder="Enter the complete event address..."
                />
              </div>
            </section>

            <section className="event-form-card">
              <div className="event-form-card-heading">
                <span className="event-form-heading-icon">
                  <Users size={18} />
                </span>

                <div>
                  <h2>Registration and Contact</h2>
                  <p>Optional information for visitors who want to participate.</p>
                </div>
              </div>

              <div className="event-form-grid">
                <div className="event-form-group">
                  <label htmlFor="event-contact-name">Contact Person</label>

                  <input
                    id="event-contact-name"
                    value={form.contactName}
                    onChange={(e) =>
                      updateField("contactName", e.target.value)
                    }
                    placeholder="Contact person name"
                  />
                </div>

                <div className="event-form-group">
                  <label htmlFor="event-contact-phone">Contact Number</label>

                  <input
                    id="event-contact-phone"
                    type="tel"
                    value={form.contactPhone}
                    onChange={(e) =>
                      updateField("contactPhone", e.target.value)
                    }
                    placeholder="Contact number"
                  />
                </div>

                <div className="event-form-group full-width">
                  <label htmlFor="event-registration-link">
                    Registration Link
                  </label>

                  <input
                    id="event-registration-link"
                    type="url"
                    value={form.registrationLink}
                    onChange={(e) =>
                      updateField("registrationLink", e.target.value)
                    }
                    placeholder="https://example.com/register"
                  />
                </div>
              </div>
            </section>
          </div>

          <aside className="event-editor-sidebar">
            <section className="event-form-card event-publish-card">
              <div className="event-form-card-heading">
                <span className="event-form-heading-icon">
                  <Send size={17} />
                </span>

                <div>
                  <h2>Publishing</h2>
                  <p>Control how your event appears.</p>
                </div>
              </div>

              <div className="event-publish-info">
                <span className="event-publish-label">CURRENT STATUS</span>
                <StatusBadge status={form.status || "Draft"} />
              </div>

              <p className="event-publish-description">
                Published events become available to display on your public
                website. Drafts remain unpublished.
              </p>

              <button
                type="button"
                className="event-preview-button"
                disabled={saving}
                onClick={() => {
                  setError("");
                  setPreview(true);
                }}
              >
                <Eye size={16} />
                Preview Event
              </button>

              <button
                type="button"
                className="event-draft-button"
                disabled={saving}
                onClick={() => submit("Draft")}
              >
                <FileText size={16} />
                {saving ? "Saving..." : "Save as Draft"}
              </button>

              <button
                type="button"
                className="event-publish-button"
                disabled={saving}
                onClick={() => submit("Published")}
              >
                <Send size={16} />
                {saving
                  ? "Saving..."
                  : event
                    ? "Update & Publish"
                    : "Publish Event"}
              </button>

              {error && <p className="event-form-error">{error}</p>}
            </section>

            <section className="event-form-card event-publish-note">
              <CheckCircle2 size={19} />

              <div>
                <strong>Before publishing</strong>
                <p>
                  Check your event image, date, venue and description. Visitors
                  will see the published information on your website.
                </p>
              </div>
            </section>
          </aside>
        </form>
      )}
    </div>
  );
}

export default function EventsManagement() {
  const [events, setEvents] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);

  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  const fetchEvents = useCallback(async () => {
    try {
      const data = await apiRequest("/api/events/admin");

      setEvents(data.map(normalizeEvent));
    } catch (error) {
      console.error("Events fetch error:", error);
      setFetchError(error.message || "Unable to load events.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function loadInitialEvents() {
      try {
        const data = await apiRequest("/api/events/admin");

        if (active) {
          setEvents(data.map(normalizeEvent));
        }
      } catch (error) {
        console.error("Events fetch error:", error);
        if (active) {
          setFetchError(error.message || "Unable to load events.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadInitialEvents();

    return () => {
      active = false;
    };
  }, []);

  const stats = useMemo(
    () => ({
      total: events.length,
      published: events.filter((item) => item.status === "Published").length,
      drafts: events.filter((item) => item.status === "Draft").length,
      completed: events.filter((item) => item.status === "Completed").length,
    }),
    [events]
  );

  const filteredEvents = useMemo(() => {
    return events.filter((event) => {
      const query = search.toLowerCase();

      const matchesSearch =
        event.title.toLowerCase().includes(query) ||
        event.venue.toLowerCase().includes(query) ||
        event.category.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "All" || event.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [events, search, statusFilter]);

  const openNewEvent = () => {
    setEditingEvent(null);
    setEditorOpen(true);
  };

  const openEditEvent = (event) => {
    setEditingEvent(event);
    setEditorOpen(true);
  };

  const saveEvent = async (data) => {
    const eventDate = toLocalISOString(data.startDate, data.startTime);

    const endDate = data.endDate
      ? toLocalISOString(
          data.endDate,
          data.endTime || "23:59"
        )
      : null;

    const payload = {
      title: data.title.trim(),
      slug: slugify(data.title),
      summary: data.summary.trim(),
      description: data.description.trim(),
      category: data.category,
      event_date: eventDate,
      end_date: endDate,
      venue: data.venue.trim(),
      address: data.address.trim() || null,
      contact_name: data.contactName.trim() || null,
      contact_phone: data.contactPhone.trim() || null,
      registration_link: data.registrationLink.trim() || null,
      cover_image_url: data.image || null,
      status: data.status.toLowerCase(),
    };

    if (editingEvent) {
      await apiRequest(`/api/events/admin/${editingEvent.id}`, {
        method: "PATCH",
        body: JSON.stringify(payload),
      });
    } else {
      await apiRequest("/api/events/admin", {
        method: "POST",
        body: JSON.stringify(payload),
      });
    }

    setEditorOpen(false);
    setEditingEvent(null);

    setLoading(true);
    setFetchError("");
    await fetchEvents();
  };

  const deleteEvent = async (id) => {
    if (!window.confirm("Are you sure you want to delete this event?")) {
      return;
    }

    try {
      setDeletingId(id);

      await apiRequest(`/api/events/admin/${id}`, {
        method: "DELETE",
      });

      setLoading(true);
      setFetchError("");
      await fetchEvents();
    } catch (error) {
      console.error("Delete event error:", error);
      window.alert(error.message || "Unable to delete event.");
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) {
    return (
      <main className="events-management">
        <p>Loading events...</p>
      </main>
    );
  }

  if (fetchError) {
    return (
      <main className="events-management">
        <h2>Unable to load events</h2>
        <p>{fetchError}</p>

        <button
          type="button"
          className="event-add-button"
          onClick={fetchEvents}
        >
          Try Again
        </button>
      </main>
    );
  }

  if (editorOpen) {
    return (
      <EventEditor
        event={editingEvent}
        onClose={() => {
          setEditorOpen(false);
          setEditingEvent(null);
        }}
        onSave={saveEvent}
      />
    );
  }

  return (
    <main className="events-management">
      <header className="events-page-heading">
        <div>
          <span className="events-eyebrow">CONTENT MANAGEMENT / EVENTS</span>
          <h1>Events Management</h1>
          <p>Create events and publish them on your public website.</p>
        </div>

        <button
          type="button"
          className="event-add-button"
          onClick={openNewEvent}
        >
          <Plus size={18} />
          Create New Event
        </button>
      </header>

      <section className="events-stats-grid">
        <div className="events-stat-card">
          <span className="events-stat-icon blue">
            <CalendarDays size={20} />
          </span>
          <strong>{stats.total}</strong>
          <span className="events-stat-title">Total Events</span>
        </div>

        <div className="events-stat-card">
          <span className="events-stat-icon mint">
            <CalendarCheck size={20} />
          </span>
          <strong>{stats.published}</strong>
          <span className="events-stat-title">Published Events</span>
        </div>

        <div className="events-stat-card">
          <span className="events-stat-icon lavender">
            <FileText size={20} />
          </span>
          <strong>{stats.drafts}</strong>
          <span className="events-stat-title">Draft Events</span>
        </div>

        <div className="events-stat-card">
          <span className="events-stat-icon coral">
            <CheckCircle2 size={20} />
          </span>
          <strong>{stats.completed}</strong>
          <span className="events-stat-title">Completed Events</span>
        </div>
      </section>

      <section className="events-content-panel">
        <div className="events-content-heading">
          <div>
            <h2>Manage Events</h2>
            <p>Review, edit and publish your association events.</p>
          </div>

          <span className="events-count">
            {filteredEvents.length} events
          </span>
        </div>

        <div className="events-toolbar">
          <div className="events-search">
            <Search size={17} />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by event title, category or venue..."
            />
          </div>

          <select
            className="events-filter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All Status</option>
            <option value="Published">Published</option>
            <option value="Draft">Draft</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>

        <div className="events-table-wrapper">
          <table className="events-table">
            <thead>
              <tr>
                <th>EVENT</th>
                <th>DATE & TIME</th>
                <th>VENUE</th>
                <th>CATEGORY</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {filteredEvents.map((event) => (
                <tr key={event.id}>
                  <td>
                    <div className="event-name-cell">
                      {event.image ? (
                        <img
                          className="event-table-image"
                          src={event.image}
                          alt=""
                        />
                      ) : (
                        <span className="event-table-icon">
                          <CalendarDays size={17} />
                        </span>
                      )}

                      <div>
                        <strong>{event.title}</strong>
                        <small>{event.summary}</small>
                      </div>
                    </div>
                  </td>

                  <td>
                    <div className="event-date-cell">
                      <strong>{formatDate(event.startDate)}</strong>
                      <small>
                        <Clock size={12} />
                        {formatTime(event.startTime)}
                      </small>
                    </div>
                  </td>

                  <td>
                    <span className="event-location">
                      <MapPin size={14} />
                      {event.venue || "—"}
                    </span>
                  </td>

                  <td>
                    <span className="event-category">
                      {event.category}
                    </span>
                  </td>

                  <td>
                    <StatusBadge status={event.status} />
                  </td>

                  <td>
                    <div className="event-actions">
                      <button
                        type="button"
                        className="event-action-button edit"
                        onClick={() => openEditEvent(event)}
                        title="Edit event"
                        aria-label={`Edit ${event.title}`}
                      >
                        <Pencil size={15} />
                      </button>

                      <button
                        type="button"
                        className="event-action-button delete"
                        onClick={() => deleteEvent(event.id)}
                        disabled={deletingId === event.id}
                        title="Delete event"
                        aria-label={`Delete ${event.title}`}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredEvents.length === 0 && (
                <tr>
                  <td colSpan="6">
                    <div className="events-empty-state">
                      <CalendarDays size={30} />
                      <strong>
                        {events.length === 0
                          ? "No events yet"
                          : "No events found"}
                      </strong>
                      <span>
                        {events.length === 0
                          ? "Create your first event to get started."
                          : "Try another search or status filter."}
                      </span>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
