
import { Link } from "react-router-dom";
import { MapPin, Phone, Mail } from "lucide-react";
import "./Footer.css";

function Footer() {
  return (
    <footer className="footer" id="contact">
      <div className="footer-container">
        <div className="footer-brand">
          <Link to="/" className="footer-logo">
            🍕 Crustly<span>.</span>
          </Link>
          <p>
            Bringing happiness one slice at a time. Fresh ingredients,
            handcrafted flavors, and pizza made with love.
          </p>
        </div>

        <div className="footer-links">
          <h3>Quick Links</h3>
          <Link to="/">Home</Link>
          <a href="#menu">Our Menu</a>
          <a href="#about">About Us</a>
          <Link to="/login">My Account</Link>
        </div>

        <div className="footer-links">
          <h3>Our Services</h3>
          <a href="#menu">Pizza Delivery</a>
          <Link to="/pizza-builder">Custom Pizza</Link>
          <a href="#offers">Special Offers</a>
          <a href="#contact">Customer Support</a>
        </div>

        <div className="footer-contact">
          <h3>Get In Touch</h3>
          <p><MapPin size={17} /> Addis Ababa, Ethiopia</p>
          <p><Phone size={17} /> +251 900 000 000</p>
          <p><Mail size={17} /> hello@crustly.com</p>
        </div>
      </div>

      <div className="footer-bottom">
        <p>© 2026 Crustly. All rights reserved.</p>
        <p>Made with ❤️ for pizza lovers.</p>
      </div>
    </footer>
  );
}

export default Footer;
