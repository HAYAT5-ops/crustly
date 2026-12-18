
import { ArrowRight, Flame } from "lucide-react";
import { Link } from "react-router-dom";
import "./OfferBanner.css";

function OfferBanner() {
  return (
    <section className="offer-section" id="offers">
      <div className="offer-container">

        <div className="offer-content">
          <span className="offer-label">
            <Flame size={15} /> SPECIAL OFFER
          </span>

          <h2>Your Pizza Night<br />
            Just Got <span>Better.</span>
          </h2>

          <p>
            Explore our delicious pizza collection and create
            your own perfect combination.
          </p>

          <Link to="/login" className="offer-button">
            Order Now <ArrowRight size={18} />
          </Link>
        </div>

        <div className="offer-image">
          <img
            src="https://images.unsplash.com/photo-1513104890138-7c749659a591?w=700"
            alt="Delicious pizza special"
          />
        </div>

      </div>
    </section>
  );
}

export default OfferBanner;
