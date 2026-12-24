
import { Link, NavLink, useLocation } from "react-router-dom";
import { ShoppingBag, Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import "./Navbar.css";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const location = useLocation();

  const updateCartCount = () => {
    try {
      const cart = JSON.parse(
        localStorage.getItem("crustlyCart") || "[]"
      );

      const count = cart.reduce(
        (total, item) => total + (Number(item.quantity) || 1),
        0
      );

      setCartCount(count);
    } catch {
      setCartCount(0);
    }
  };

  useEffect(() => {
    updateCartCount();

    window.addEventListener("cartUpdated", updateCartCount);
    window.addEventListener("storage", updateCartCount);

    return () => {
      window.removeEventListener("cartUpdated", updateCartCount);
      window.removeEventListener("storage", updateCartCount);
    };
  }, [location.pathname]);

  return (
    <header className="navbar">
      <div className="nav-container">

        <Link
          to="/"
          className="nav-logo"
          onClick={() => setMenuOpen(false)}
        >
          <span className="logo-icon">🍕</span>
          <span>
            Crust<span className="logo-highlight">ly.</span>
          </span>
        </Link>

        <nav className={`nav-links ${menuOpen ? "active" : ""}`}>
          <NavLink to="/" onClick={() => setMenuOpen(false)}>
            Home
          </NavLink>

          <a href="#menu" onClick={() => setMenuOpen(false)}>
            Our Menu
          </a>

          <a href="#about" onClick={() => setMenuOpen(false)}>
            About Us
          </a>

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

          <Link to="/login" className="nav-login">
            Sign In
          </Link>

          <Link
            to="/cart"
            className="nav-cart"
            aria-label={`Shopping cart with ${cartCount} items`}
            onClick={() => setMenuOpen(false)}
          >
            <ShoppingBag size={21} />

            {cartCount > 0 && (
              <span className="cart-count">
                {cartCount > 99 ? "99+" : cartCount}
              </span>
            )}
          </Link>

          <Link
            to="/pizza-builder"
            className="nav-order"
            onClick={() => setMenuOpen(false)}
          >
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
