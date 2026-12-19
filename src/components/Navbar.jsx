
import { Link, NavLink } from "react-router-dom";
import { ShoppingBag, Menu, X } from "lucide-react";
import { useState } from "react";
import "./Navbar.css";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="navbar">
      <div className="nav-container">

        <Link to="/" className="nav-logo">
          <span className="logo-icon">🍕</span>
          <span>Crust<span className="logo-highlight">ly.</span></span>
        </Link>

        <nav className={`nav-links ${menuOpen ? "active" : ""}`}>
          <NavLink to="/" onClick={() => setMenuOpen(false)}>Home</NavLink>
          <a href="#menu" onClick={() => setMenuOpen(false)}>Our Menu</a>
          <a href="#about" onClick={() => setMenuOpen(false)}>About Us</a>
            <a
  href="#contact"
  onClick={(e) => {
    e.preventDefault();
    setMenuOpen(false);

    document.getElementById("contact")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }}
>
  Contact
</a>

        </nav>

        <div className="nav-actions">
          <Link to="/login" className="nav-login">Sign In</Link>
         <Link to="/pizza-builder" className="nav-order">
            <ShoppingBag size={17} />
            Order Now
          </Link>
        </div>

        <button
          className="menu-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation"
        >
          {menuOpen ? <X /> : <Menu />}
        </button>

      </div>
    </header>
  );
}

export default Navbar;
