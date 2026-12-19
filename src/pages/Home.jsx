import About from "../components/About";
import OfferBanner from "../components/OfferBanner";
import Footer from "../components/Footer";
import { Link } from "react-router-dom";
import { ArrowRight, Star, Clock, Flame } from "lucide-react";
import Navbar from "../components/Navbar";
import "./Home.css";
import FeaturedMenu from "../components/FeaturedMenu";

function Home() {
  return (
    <>
      <Navbar />

      <main>
        <section className="hero">
          <div className="hero-content">
            <div className="hero-tag">
              <Flame size={15} />
              FRESHLY BAKED, ALWAYS
            </div>

            <h1>
              A Slice of <span>Happiness</span>
              <br />
              in Every Bite.
            </h1>

            <p>
              Handcrafted pizzas, fresh ingredients, and unforgettable
              flavors. Your next favorite slice is just a click away.
            </p>

            <div className="hero-buttons">
              <Link to="/login" className="hero-primary">
                Order Your Pizza <ArrowRight size={18} />
              </Link>

              <a href="#menu" className="hero-secondary">
                Explore Menu
              </a>
            </div>

            <div className="hero-stats">
              <div className="hero-rating">
                <Star fill="#FFB703" color="#FFB703" size={17} />
                <strong>4.9/5</strong>
                <span>Customer Rating</span>
              </div>

              <div className="hero-delivery">
                <Clock size={19} color="#E63946" />
                <strong>30 min</strong>
                <span>Fast Delivery</span>
              </div>
            </div>
          </div>

          <div className="hero-image">
            <img
              src="https://images.unsplash.com/photo-1579751626657-72bc17010498?w=1000"
              alt="Freshly baked delicious pizza"
            />

            <div className="hero-image-label">
              <span>✦</span>
              Made with love, served hot.
            </div>
          </div>
        </section>
        <FeaturedMenu />
         <About />
         <OfferBanner />
      </main>
        <Footer />
    </>
  );
}

export default Home;
