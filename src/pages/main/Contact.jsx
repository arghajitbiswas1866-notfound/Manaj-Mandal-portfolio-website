
import { useState } from "react";
import "./Contact.css";

const contactDetails = [
  {
    label: "Organisation",
    value: "All Paschim Bengal Tea Workers' Welfare Association",
  },
  {
    label: "Office",
    value: "Official office address to be added",
  },
  {
    label: "Email",
    value: "Official email address to be added",
  },
  {
    label: "Working Hours",
    value: "Office timings to be announced",
  },
];

export default function Contact() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const whatsappMessage = `APGTWA Website Enquiry

Name: ${formData.name}
Email: ${formData.email}
Subject: ${formData.subject}

Message:
${formData.message}`;

    const whatsappNumber = "91XXXXXXXXXX";
    const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
      whatsappMessage
    )}`;

    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <main className="contact-page">
      <section className="contact-hero">
        <div className="contact-container">
          <span className="contact-eyebrow">WE ARE HERE TO HELP</span>

          <h1>
            Get in <span>Touch.</span>
          </h1>

          <p>
            Have a question, suggestion or enquiry? Connect with the
            All Paschim Bengal Tea Workers' Welfare Association.
          </p>

          <div className="contact-breadcrumb">
            Home / Contact
          </div>
        </div>
      </section>

      <section className="contact-main contact-container">
        <div className="contact-info">
          <span className="contact-label">CONTACT INFORMATION</span>
          <h2>Let's start a conversation.</h2>

          <p className="contact-description">
            We welcome enquiries and messages from tea workers,
            members, supporters and other interested individuals.
          </p>

          <div className="contact-details">
            {contactDetails.map((detail) => (
              <div className="contact-detail" key={detail.label}>
                <span>{detail.label}</span>
                <p>{detail.value}</p>
              </div>
            ))}
          </div>

          <div className="contact-whatsapp-note">
            <span>WHATSAPP</span>
            <p>
              You can also send your enquiry through our official
              WhatsApp messaging channel once the contact number
              has been configured.
            </p>
          </div>
        </div>

        <div className="contact-form-wrapper">
          <span className="contact-label">SEND AN ENQUIRY</span>
          <h2>Write to us</h2>

          <form className="contact-form" onSubmit={handleSubmit}>
            <div className="contact-field">
              <label htmlFor="contact-name">Your name *</label>
              <input
                id="contact-name"
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter your name"
                required
              />
            </div>

            <div className="contact-field">
              <label htmlFor="contact-email">Email address *</label>
              <input
                id="contact-email"
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter your email address"
                required
              />
            </div>

            <div className="contact-field">
              <label htmlFor="contact-subject">Subject *</label>
              <input
                id="contact-subject"
                type="text"
                name="subject"
                value={formData.subject}
                onChange={handleChange}
                placeholder="What is your enquiry about?"
                required
              />
            </div>

            <div className="contact-field">
              <label htmlFor="contact-message">Your message *</label>
              <textarea
                id="contact-message"
                name="message"
                value={formData.message}
                onChange={handleChange}
                placeholder="Write your message here..."
                rows="5"
                required
              />
            </div>

            <button className="contact-submit" type="submit">
              Send enquiry
              <span>→</span>
            </button>

            <p className="contact-form-note">
              Your message will open in WhatsApp for you to review
              and send. It is not submitted automatically.
            </p>
          </form>
        </div>
      </section>

      <section className="contact-bottom">
        <div className="contact-container">
          <h2>Stay connected with APGTWA.</h2>
          <p>
            Follow the association's official channels for updates,
            announcements and activities.
          </p>
        </div>
      </section>
    </main>
  );
}
