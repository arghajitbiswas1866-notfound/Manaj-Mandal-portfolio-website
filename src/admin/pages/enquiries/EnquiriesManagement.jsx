
import { useEffect, useMemo, useState } from "react";
import {
  Search,
  RefreshCw,
  Mail,
  Clock,
  CheckCircle2,
  Eye,
  Trash2,
  X,
  ArrowLeft,
} from "lucide-react";
import { API_URL } from "../../../lib/api";
import { supabase } from "../../../lib/supabaseClient";
import "./EnquiriesManagement.css";

export default function EnquiriesManagement() {
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [selectedEnquiry, setSelectedEnquiry] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  const getToken = async () => {
    const {
      data: { session },
      error,
    } = await supabase.auth.getSession();

    if (error || !session?.access_token) {
      throw new Error("Administrator session not found. Please log in again.");
    }

    return session.access_token;
  };

  useEffect(() => {
    let active = true;

    async function loadEnquiries() {
      try {
        const token = await getToken();

        const response = await fetch(`${API_URL}/api/contact/admin`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
          throw new Error(data.detail || "Unable to load enquiries.");
        }

        if (active) {
          setEnquiries(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Something went wrong.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadEnquiries();

    return () => {
      active = false;
    };
  }, []);

  const fetchEnquiries = async () => {
    setLoading(true);
    setError("");

    try {
      const token = await getToken();
      const response = await fetch(`${API_URL}/api/contact/admin`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.detail || "Unable to load enquiries.");
      }

      setEnquiries(Array.isArray(data) ? data : []);

      if (selectedEnquiry) {
        const updated = data.find(
          (item) => item.id === selectedEnquiry.id
        );
        setSelectedEnquiry(updated || null);
      }
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const stats = useMemo(() => ({
    total: enquiries.length,
    new: enquiries.filter((item) => item.status === "new").length,
    read: enquiries.filter((item) => item.status === "read").length,
    resolved: enquiries.filter((item) => item.status === "resolved").length,
  }), [enquiries]);

  const filteredEnquiries = useMemo(() => {
    return enquiries.filter((item) => {
      const matchesFilter =
        filter === "all" || item.status === filter;

      const searchText = search.toLowerCase();

      const matchesSearch = [
        item.name,
        item.email,
        item.subject,
        item.message,
      ].some((value) =>
        String(value || "").toLowerCase().includes(searchText)
      );

      return matchesFilter && matchesSearch;
    });
  }, [enquiries, filter, search]);

  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const updateStatus = async (enquiry, status) => {
    try {
      setActionLoading(true);
      setActionError("");

      const token = await getToken();

      const response = await fetch(
        `${API_URL}/api/contact/admin/${enquiry.id}`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status }),
        }
      );

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(result.detail || "Unable to update enquiry.");
      }

      setEnquiries((previous) =>
        previous.map((item) =>
          item.id === enquiry.id ? result.data : item
        )
      );

      setSelectedEnquiry(result.data);
    } catch (err) {
      setActionError(err.message || "Unable to update enquiry.");
    } finally {
      setActionLoading(false);
    }
  };

  const deleteEnquiry = async (enquiry) => {
    const confirmed = window.confirm(
      `Are you sure you want to permanently delete the enquiry from ${enquiry.name}?`
    );

    if (!confirmed) return;

    try {
      setActionLoading(true);
      setActionError("");

      const token = await getToken();

      const response = await fetch(
        `${API_URL}/api/contact/admin/${enquiry.id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(result.detail || "Unable to delete enquiry.");
      }

      setEnquiries((previous) =>
        previous.filter((item) => item.id !== enquiry.id)
      );

      setSelectedEnquiry(null);
    } catch (err) {
      setActionError(err.message || "Unable to delete enquiry.");
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="enquiries-page">
      <div className="enquiries-heading">
        <div>
          <span>COMMUNICATION</span>
          <h1>Contact Enquiries</h1>
          <p>Manage enquiries submitted through the website.</p>
        </div>

        <button
          className="enquiries-refresh"
          onClick={fetchEnquiries}
          disabled={loading || actionLoading}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <div className="enquiries-stats">
        <div className="enquiries-stat-card">
          <Mail size={20} />
          <div>
            <span>Total Enquiries</span>
            <h2>{stats.total}</h2>
          </div>
        </div>

        <div className="enquiries-stat-card">
          <Clock size={20} />
          <div>
            <span>New</span>
            <h2>{stats.new}</h2>
          </div>
        </div>

        <div className="enquiries-stat-card">
          <Mail size={20} />
          <div>
            <span>Read</span>
            <h2>{stats.read}</h2>
          </div>
        </div>

        <div className="enquiries-stat-card">
          <CheckCircle2 size={20} />
          <div>
            <span>Resolved</span>
            <h2>{stats.resolved}</h2>
          </div>
        </div>
      </div>

      <div className="enquiries-toolbar">
        <div className="enquiries-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search enquiries..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="all">All Enquiries</option>
          <option value="new">New</option>
          <option value="read">Read</option>
          <option value="resolved">Resolved</option>
        </select>
      </div>

      {error && (
        <div className="enquiries-error">
          {error}
          <button onClick={fetchEnquiries}>Try Again</button>
        </div>
      )}

      {loading ? (
        <div className="enquiries-empty">Loading enquiries...</div>
      ) : !error && filteredEnquiries.length === 0 ? (
        <div className="enquiries-empty">
          <Mail size={35} />
          <h3>
            {enquiries.length === 0
              ? "No enquiries yet"
              : "No matching enquiries"}
          </h3>
          <p>
            {enquiries.length === 0
              ? "Website contact enquiries will appear here when visitors submit the contact form."
              : "Try changing your search or filter."}
          </p>
        </div>
      ) : !error ? (
        <div className="enquiries-table-wrapper">
          <table className="enquiries-table">
            <thead>
              <tr>
                <th>Visitor</th>
                <th>Subject</th>
                <th>Message</th>
                <th>Date Received</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredEnquiries.map((item) => (
                <tr key={item.id}>
                  <td>
                    <strong>{item.name}</strong>
                    <span>{item.email}</span>
                  </td>
                  <td>{item.subject}</td>
                  <td className="enquiries-message">{item.message}</td>
                  <td>{formatDate(item.created_at)}</td>
                  <td>
                    <span className={`enquiry-status ${item.status}`}>
                      {item.status}
                    </span>
                  </td>
                  <td>
                    <button
                      className="enquiry-icon-button"
                      title="View enquiry"
                      onClick={() => {
                        setSelectedEnquiry(item);
                        setActionError("");
                      }}
                    >
                      <Eye size={17} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}

      {selectedEnquiry && (
        <div
          className="enquiry-modal-overlay"
          onClick={() => {
            if (!actionLoading) setSelectedEnquiry(null);
          }}
        >
          <div
            className="enquiry-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="enquiry-modal-heading">
              <div>
                <span>ENQUIRY DETAILS</span>
                <h2>{selectedEnquiry.subject}</h2>
              </div>

              <button
                className="enquiry-icon-button"
                onClick={() => setSelectedEnquiry(null)}
                disabled={actionLoading}
                aria-label="Close enquiry"
              >
                <X size={20} />
              </button>
            </div>

            <div className="enquiry-modal-body">
              <div className="enquiry-detail">
                <span>Visitor name</span>
                <strong>{selectedEnquiry.name}</strong>
              </div>

              <div className="enquiry-detail">
                <span>Email address</span>
                <strong>{selectedEnquiry.email}</strong>
              </div>

              <div className="enquiry-detail">
                <span>Date received</span>
                <strong>{formatDate(selectedEnquiry.created_at)}</strong>
              </div>

              <div className="enquiry-detail">
                <span>Current status</span>
                <span className={`enquiry-status ${selectedEnquiry.status}`}>
                  {selectedEnquiry.status}
                </span>
              </div>

              <div className="enquiry-detail enquiry-full-message">
                <span>Message</span>
                <p>{selectedEnquiry.message}</p>
              </div>
            </div>

            {actionError && (
              <div className="enquiries-error">{actionError}</div>
            )}

            <div className="enquiry-modal-actions">
              <button
                className="enquiry-back-button"
                onClick={() => setSelectedEnquiry(null)}
                disabled={actionLoading}
              >
                <ArrowLeft size={16} />
                Back
              </button>

              <select
                value={selectedEnquiry.status}
                onChange={(e) =>
                  updateStatus(selectedEnquiry, e.target.value)
                }
                disabled={actionLoading}
                aria-label="Change enquiry status"
              >
                <option value="new">New</option>
                <option value="read">Read</option>
                <option value="resolved">Resolved</option>
              </select>

              <button
                className="enquiry-delete-button"
                onClick={() => deleteEnquiry(selectedEnquiry)}
                disabled={actionLoading}
              >
                <Trash2 size={16} />
                Delete
              </button>
            </div>

            {actionLoading && (
              <p className="enquiry-action-loading">Please wait...</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
