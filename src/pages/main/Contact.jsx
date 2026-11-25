
import { useState } from "react";
import "./Contact.css";

const API_URL =
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

export default function Contact() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const handleChange = (e) => {
    setFormData((previous) => ({
      ...previous,
      [e.target.name]: e.target.value,
    }));

    setSuccessMessage("");
    setErrorMessage("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setSuccessMessage("");
    setErrorMessage("");

    try {
      const response = await fetch(`${API_URL}/api/contact/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          name: formData.name.trim(),
          email: formData.email.trim(),
          subject: formData.subject.trim(),
          message: formData.message.trim(),
        }),
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          result.detail || "Unable to submit your enquiry. Please try again."
        );
      }

      setSuccessMessage(
        "Thank you! Your enquiry has been submitted successfully. We appreciate you contacting Manaj Mandal."
      );

      setFormData({
        name: "",
        email: "",
        subject: "",
        message: "",
      });

    } catch (error) {
      setErrorMessage(
        error.message ||
        "Something went wrong. Please try again later."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="contact-page">

      {/* CONTACT HERO */}

      <section className="contact-hero">
        <div className="contact-container">
          <span className="contact-eyebrow">
            WE ARE HERE TO HELP
          </span>

          <h1>
            Get in <span>Touch.</span>
          </h1>

          <p>
            Have a question, suggestion or enquiry?
            Send us a message and we will get back to you.
          </p>

          <div className="contact-breadcrumb">
            Home / Contact
          </div>
        </div>
      </section>

      {/* CONTACT MAIN */}

      <section className="contact-main contact-container">

        {/* INFORMATION SECTION */}

        <div className="contact-info">
          <span className="contact-label">
            CONTACT INFORMATION
          </span>

          <h2>Let's start a conversation.</h2>

          <p className="contact-description">
            Manaj Mandal welcomes enquiries, suggestions
            and messages from members, visitors and
            everyone interested in our activities.
          </p>

          <div className="contact-details">
            <div className="contact-detail">
              <span>Enquiries</span>
              <p>
                Submit your message using the contact form.
              </p>
            </div>

            <div className="contact-detail">
              <span>Response</span>
              <p>
                Your enquiry will be recorded and forwarded
                to our official email notification system.
              </p>
            </div>

            <div className="contact-detail">
              <span>Privacy</span>
              <p>
                Your submitted information is handled
                through our website enquiry system.
              </p>
            </div>
          </div>
        </div>

        {/* CONTACT FORM */}

        <div className="contact-form-wrapper">
          <span className="contact-label">
            SEND AN ENQUIRY
          </span>

          <h2>Write to us</h2>

          <form
            className="contact-form"
            onSubmit={handleSubmit}
          >

            <div className="contact-field">
              <label htmlFor="contact-name">
                Your name *
              </label>

              <input
                id="contact-name"
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter your name"
                maxLength={150}
                autoComplete="name"
                required
                disabled={loading}
              />
            </div>

            <div className="contact-field">
              <label htmlFor="contact-email">
                Email address *
              </label>

              <input
                id="contact-email"
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter your email address"
                maxLength={254}
                autoComplete="email"
                required
                disabled={loading}
              />
            </div>

            <div className="contact-field">
              <label htmlFor="contact-subject">
                Subject *
              </label>

              <input
                id="contact-subject"
                type="text"
                name="subject"
                value={formData.subject}
                onChange={handleChange}
                placeholder="What is your enquiry about?"
                maxLength={200}
                required
                disabled={loading}
              />
            </div>

            <div className="contact-field">
              <label htmlFor="contact-message">
                Your message *
              </label>

              <textarea
                id="contact-message"
                name="message"
                value={formData.message}
                onChange={handleChange}
                placeholder="Write your message here..."
                rows="5"
                maxLength={10000}
                required
                disabled={loading}
              />
            </div>

            {/* SUCCESS MESSAGE */}

            {successMessage && (
              <div
                className="contact-success-message"
                role="status"
                aria-live="polite"
              >
                {successMessage}
              </div>
            )}

            {/* ERROR MESSAGE */}

            {errorMessage && (
              <div
                className="contact-error-message"
                role="alert"
              >
                {errorMessage}
              </div>
            )}

            <button
              className="contact-submit"
              type="submit"
              disabled={loading}
            >
              {loading ? "Submitting..." : "Send enquiry"}

              {!loading && <span>→</span>}
            </button>

            <p className="contact-form-note">
              Your enquiry will be securely submitted
              through our website and forwarded to
              our official notification system.
            </p>

          </form>
        </div>

      </section>

      {/* BOTTOM SECTION */}

      <section className="contact-bottom">
        <div className="contact-container">
          <h2>Stay connected with Manaj Mandal.</h2>

          <p>
            Stay informed about our latest news,
            announcements, events and activities.
          </p>
        </div>
      </section>

    </main>
  );
}
