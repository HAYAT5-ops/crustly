
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  LayoutDashboard,
  ShoppingBag,
  Pizza,
  MapPin,
  User,
  Settings,
  LogOut,
  Headphones,
  Phone,
  Mail,
  Clock,
  Send,
  ChevronDown,
  MessageCircle,
} from "lucide-react";
import "./Support.css";

function Support() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    orderNumber: "",
    topic: "Order Issue",
    message: "",
  });

  const [submitted, setSubmitted] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);

  const faqs = [
    {
      question: "How can I track my pizza order?",
      answer:
        "Visit the Track Order page from your dashboard to check your order progress.",
    },
    {
      question: "How long does delivery take?",
      answer:
        "Delivery usually takes around 30–45 minutes, depending on your location and order volume.",
    },
    {
      question: "Can I cancel my order?",
      answer:
        "Please contact our support team as soon as possible. Cancellation depends on the order preparation status.",
    },
    {
      question: "What payment methods are available?",
      answer:
        "Cash on delivery is available. Online card payment will be supported after payment gateway integration.",
    },
    {
      question: "What should I do if my order is incorrect?",
      answer:
        "Send us a message using the support form and include your order number so our team can review the issue.",
    },
  ];

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const newRequest = {
      ...form,
      id: `SUP-${Date.now().toString().slice(-6)}`,
      date: new Date().toISOString(),
    };

    const existingRequests = JSON.parse(
      localStorage.getItem("crustlySupportRequests") || "[]"
    );

    localStorage.setItem(
      "crustlySupportRequests",
      JSON.stringify([...existingRequests, newRequest])
    );

    setSubmitted(true);
    setForm({
      name: "",
      email: "",
      orderNumber: "",
      topic: "Order Issue",
      message: "",
    });
  };

  return (
    <div className="support-layout">
      <aside className="support-sidebar">
        <Link to="/" className="support-logo">
          🍕 Crustly<span>.</span>
        </Link>

        <p className="support-menu-label">MENU</p>

        <nav className="support-nav">
          <Link to="/dashboard">
            <LayoutDashboard size={19} /> Dashboard
          </Link>
          <Link to="/pizza-builder">
            <Pizza size={19} /> Order Pizza
          </Link>
          <Link to="/orders">
            <ShoppingBag size={19} /> My Orders
          </Link>
          <Link to="/tracking">
            <MapPin size={19} /> Track Order
          </Link>
          <Link to="/profile">
            <User size={19} /> My Profile
          </Link>
          <Link to="/settings">
            <Settings size={19} /> Settings
          </Link>
          <Link to="/support" className="active">
            <Headphones size={19} /> Support
          </Link>
        </nav>

        <Link to="/login" className="support-logout">
          <LogOut size={19} /> Sign Out
        </Link>
      </aside>

      <main className="support-main">
        <header className="support-header">
          <div>
            <p className="support-breadcrumb">Dashboard / Support</p>
            <h1>Customer Support</h1>
          </div>
          <div className="support-header-icon">
            <Headphones size={22} />
          </div>
        </header>

        <section className="support-welcome">
          <div>
            <span>WE'RE HERE TO HELP</span>
            <h2>How can we help you today?</h2>
            <p>
              Have a question about your order? Need assistance? Our team is
              ready to help make your Crustly experience better.
            </p>
          </div>
          <div className="support-welcome-icon">💬</div>
        </section>

        <section className="support-contact-grid">
          <div className="support-contact-card">
            <div className="support-contact-icon">
              <Phone size={21} />
            </div>
            <h3>Call Us</h3>
            <p>Speak directly with our team.</p>
            <a href="tel:+251911000000">+251 911 000 000</a>
          </div>

          <div className="support-contact-card">
            <div className="support-contact-icon">
              <Mail size={21} />
            </div>
            <h3>Email Us</h3>
            <p>Send us your questions anytime.</p>
            <a href="mailto:support@crustly.com">support@crustly.com</a>
          </div>

          <div className="support-contact-card">
            <div className="support-contact-icon">
              <Clock size={21} />
            </div>
            <h3>Working Hours</h3>
            <p>We're available to assist you.</p>
            <strong>Every day · 9 AM – 10 PM</strong>
          </div>
        </section>

        <section className="support-content-grid">
          <div className="support-form-card">
            <div className="support-section-heading">
              <div>
                <span>GET IN TOUCH</span>
                <h2>Send us a message</h2>
              </div>
              <MessageCircle size={25} />
            </div>

            {submitted ? (
              <div className="support-success">
                <div>✓</div>
                <h3>Message submitted!</h3>
                <p>
                  Your request has been saved on this device. Our support
                  system will be connected when the backend is implemented.
                </p>
                <button onClick={() => setSubmitted(false)}>
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="support-form">
                <div className="support-form-row">
                  <div className="support-field">
                    <label>Your Name</label>
                    <input
                      type="text"
                      name="name"
                      placeholder="Enter your name"
                      value={form.name}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="support-field">
                    <label>Email Address</label>
                    <input
                      type="email"
                      name="email"
                      placeholder="Enter your email"
                      value={form.email}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="support-form-row">
                  <div className="support-field">
                    <label>Order Number (Optional)</label>
                    <input
                      type="text"
                      name="orderNumber"
                      placeholder="e.g. CR-2026-001"
                      value={form.orderNumber}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="support-field">
                    <label>What do you need help with?</label>
                    <div className="support-select-wrapper">
                      <select
                        name="topic"
                        value={form.topic}
                        onChange={handleChange}
                      >
                        <option>Order Issue</option>
                        <option>Payment Problem</option>
                        <option>Delivery Problem</option>
                        <option>Food Quality</option>
                        <option>Account Problem</option>
                        <option>Other Question</option>
                      </select>
                      <ChevronDown size={17} />
                    </div>
                  </div>
                </div>

                <div className="support-field">
                  <label>Your Message</label>
                  <textarea
                    name="message"
                    placeholder="Tell us how we can help..."
                    rows="5"
                    value={form.message}
                    onChange={handleChange}
                    required
                  />
                </div>

                <button type="submit" className="support-submit">
                  Send Message <Send size={17} />
                </button>
              </form>
            )}
          </div>

          <div className="support-faq-card">
            <div className="support-section-heading">
              <div>
                <span>QUICK ANSWERS</span>
                <h2>Frequently Asked Questions</h2>
              </div>
            </div>

            <div className="support-faq-list">
              {faqs.map((faq, index) => (
                <div className="support-faq-item" key={index}>
                  <button
                    className="support-faq-question"
                    onClick={() =>
                      setOpenFaq(openFaq === index ? -1 : index)
                    }
                  >
                    {faq.question}
                    <ChevronDown
                      size={18}
                      className={openFaq === index ? "rotated" : ""}
                    />
                  </button>

                  {openFaq === index && (
                    <p className="support-faq-answer">{faq.answer}</p>
                  )}
                </div>
              ))}
            </div>

            <div className="support-faq-bottom">
              <span>Still need help?</span>
              <p>Send us a message and tell us what happened.</p>
            </div>
          </div>
        </section>

        <footer className="support-footer">
          © 2026 Crustly. Made with ❤️ for pizza lovers.
        </footer>
      </main>
    </div>
  );
}

export default Support;
