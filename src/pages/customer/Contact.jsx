
import React, { useState } from "react";
import "./Contact.css";
import SEO from "../../components/SEO";

import api from "../../services/api";

function Contact() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: ""
  });

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });

    setError("");
    setSuccess("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setSuccess("");
    setError("");

    try {
      const response = await api.post(
        "/contact-messages",
        formData
      );

      setSuccess(
        response.data.message ||
        "Thank you for contacting LUVINA! We will get back to you soon."
      );

      setFormData({
        name: "",
        email: "",
        subject: "",
        message: ""
      });

    } catch (err) {
      if (err.response?.data?.errors) {
        const validationErrors = Object.values(
          err.response.data.errors
        ).flat();

        setError(validationErrors.join(" "));
      } else {
        setError(
          err.response?.data?.message ||
          "Unable to send your message. Please try again."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const faqs = [
    {
      question: "How can I place an order?",
      answer: "You can browse our products, add your favourite items to the cart and place your order through our website."
    },
    {
      question: "Do you offer islandwide delivery?",
      answer: "Yes! We offer delivery services across Sri Lanka."
    },
    {
      question: "Can I customize teddy bears?",
      answer: "Yes! You can contact us with your customization requirements."
    },
    {
      question: "How can I track my order?",
      answer: "You can contact our customer support team to get updates about your order."
    }
  ];

  return (
    <div className="contact-page">

      <SEO
        title="Contact LUVINA | Get in Touch"
        description="Contact LUVINA for handmade flowers, decorative lamps, customized products and unique gifts. We offer islandwide delivery across Sri Lanka."
      />

      {/* HERO SECTION */}

      <section className="contact-hero">

        <span>WE WOULD LOVE TO HEAR FROM YOU 🎀</span>

        <h1>Get In Touch</h1>

        <p>
          Have a question or need help choosing a gift?
          We are always happy to help you!
        </p>

      </section>

      {/* CONTACT INFORMATION + FORM */}

      <section className="contact-container">

        <div className="contact-info">

          <h2>Let's Talk</h2>

          <p>
            Feel free to contact us.
            We will get back to you as soon as possible.
          </p>

          <div className="contact-detail">
            <span>📍</span>
            <div>
              <h3>Our Location</h3>
              <p>
                No.140, Nadun Vihara Road, Kiriella,
                Ratnapura, Sri Lanka.
              </p>
            </div>
          </div>

          <div className="contact-detail">
            <span>📧</span>
            <div>
              <h3>Email Us</h3>
              <p>luvinastores222@gmail.com</p>
            </div>
          </div>

          <div className="contact-detail">
            <span>📞</span>
            <div>
              <h3>Call Us</h3>
              <p>+94769724794</p>
            </div>
          </div>

          <div className="contact-detail">
            <span>🕒</span>
            <div>
              <h3>Business Hours</h3>
              <p>Monday - Sunday</p>
              <p>9.00 AM - 6.00 PM</p>
            </div>
          </div>

          <a
            href="https://wa.me/94769724794"
            target="_blank"
            rel="noreferrer"
            className="whatsapp-btn"
          >
            💬 Chat With Us on WhatsApp
          </a>

        </div>

        {/* CONTACT FORM */}

        <div className="contact-form">

          <h2>Send Us a Message</h2>

          <p>
            We'd love to hear from you.
            Send us your questions or feedback.
          </p>

          {success && (
            <p
              role="status"
              style={{
                color: "green",
                background: "#eaf8ed",
                padding: "12px",
                borderRadius: "8px",
                marginBottom: "15px"
              }}
            >
              ✓ {success}
            </p>
          )}

          {error && (
            <p
              role="alert"
              style={{
                color: "#c62828",
                background: "#ffebee",
                padding: "12px",
                borderRadius: "8px",
                marginBottom: "15px"
              }}
            >
              {error}
            </p>
          )}

          <form onSubmit={handleSubmit}>

            <label>Your Name</label>

            <input
              type="text"
              name="name"
              placeholder="Enter your name"
              value={formData.name}
              onChange={handleChange}
              maxLength="255"
              required
              disabled={loading}
            />

            <label>Your Email</label>

            <input
              type="email"
              name="email"
              placeholder="Enter your email"
              value={formData.email}
              onChange={handleChange}
              maxLength="255"
              required
              disabled={loading}
            />

            <label>Subject</label>

            <input
              type="text"
              name="subject"
              placeholder="Enter subject"
              value={formData.subject}
              onChange={handleChange}
              maxLength="255"
              required
              disabled={loading}
            />

            <label>Your Message</label>

            <textarea
              name="message"
              rows="5"
              placeholder="Write your message..."
              value={formData.message}
              onChange={handleChange}
              maxLength="5000"
              required
              disabled={loading}
            />

            <button type="submit" disabled={loading}>
              {loading ? "Sending..." : "Send Message →"}
            </button>

          </form>

        </div>

      </section>

      {/* GOOGLE MAP */}

      <section className="contact-map">

        <h2>Find Us</h2>

        <p>We are always happy to connect with you!</p>

        <iframe
          title="LUVINA Location"
          src="https://www.google.com/maps?q=Kiriella,Ratnapura,Sri%20Lanka&output=embed"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        ></iframe>

      </section>

      {/* FAQ SECTION */}

      <section className="contact-faq">

        <span>NEED SOME HELP?</span>

        <h2>Frequently Asked Questions</h2>

        <p>Here are some answers to common questions.</p>

        <div className="faq-container">

          {faqs.map((faq, index) => (

            <details key={index} className="faq-item">

              <summary>{faq.question}</summary>

              <p>{faq.answer}</p>

            </details>

          ))}

        </div>

      </section>

    </div>
  );
}

export default Contact;
