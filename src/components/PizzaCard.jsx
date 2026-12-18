
import { ShoppingBag, Star } from "lucide-react";
import "./PizzaCard.css";

function PizzaCard({ pizza }) {
  return (
    <article className="pizza-card">
      <div className="pizza-card-image">
        <img src={pizza.image} alt={pizza.name} />
        {pizza.popular && <span className="pizza-badge">BEST SELLER</span>}
      </div>

      <div className="pizza-card-content">
        <div className="pizza-card-rating">
          <Star size={14} fill="#FFB703" color="#FFB703" />
          <span>{pizza.rating}</span>
        </div>

        <h3>{pizza.name}</h3>
        <p>{pizza.description}</p>

        <div className="pizza-card-bottom">
          <strong>{pizza.price.toLocaleString()} ETB</strong>

          <button
            className="pizza-add-button"
            onClick={() => alert(`${pizza.name} added to your cart!`)}
            aria-label={`Add ${pizza.name} to cart`}
          >
            <ShoppingBag size={17} />
          </button>
        </div>
      </div>
    </article>
  );
}

export default PizzaCard;
