
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  ShoppingBag,
  ArrowLeft,
  Plus,
  Minus,
} from "lucide-react";
import "./PizzaBuilder.css";

const sizes = [
  { name: "Small", price: 350, description: "8 inches" },
  { name: "Medium", price: 450, description: "10 inches" },
  { name: "Large", price: 550, description: "12 inches" },
];

const crusts = [
  { name: "Thin Crust", price: 0 },
  { name: "Classic Crust", price: 50 },
  { name: "Stuffed Crust", price: 120 },
];

const sauces = [
  { name: "Tomato Sauce", price: 0 },
  { name: "BBQ Sauce", price: 30 },
  { name: "Alfredo Sauce", price: 40 },
];

const cheeses = [
  { name: "Mozzarella", price: 0 },
  { name: "Cheddar", price: 40 },
  { name: "Extra Cheese", price: 80 },
];

const toppings = [
  { name: "Pepperoni", price: 70, emoji: "🥓" },
  { name: "Chicken", price: 80, emoji: "🍗" },
  { name: "Mushrooms", price: 40, emoji: "🍄" },
  { name: "Black Olives", price: 35, emoji: "🫒" },
  { name: "Onions", price: 25, emoji: "🧅" },
  { name: "Bell Peppers", price: 30, emoji: "🫑" },
];

function PizzaBuilder() {
  const [size, setSize] = useState("Medium");
  const [crust, setCrust] = useState("Classic Crust");
  const [sauce, setSauce] = useState("Tomato Sauce");
  const [cheese, setCheese] = useState("Mozzarella");
  const [selectedToppings, setSelectedToppings] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [cartCount, setCartCount] = useState(0);

  const updateCartCount = () => {
    try {
      const savedCart = JSON.parse(
        localStorage.getItem("crustlyCart") || "[]"
      );

      const count = Array.isArray(savedCart)
        ? savedCart.reduce(
            (sum, item) => sum + (Number(item.quantity) || 1),
            0
          )
        : 0;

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
  }, []);

  const selectedSize = sizes.find((item) => item.name === size);
  const selectedCrust = crusts.find((item) => item.name === crust);
  const selectedSauce = sauces.find((item) => item.name === sauce);
  const selectedCheese = cheeses.find((item) => item.name === cheese);

  const toppingsPrice = toppings
    .filter((item) => selectedToppings.includes(item.name))
    .reduce((sum, item) => sum + item.price, 0);

  const unitPrice =
    selectedSize.price +
    selectedCrust.price +
    selectedSauce.price +
    selectedCheese.price +
    toppingsPrice;

  const totalPrice = unitPrice * quantity;

  const toggleTopping = (name) => {
    setSelectedToppings((previous) =>
      previous.includes(name)
        ? previous.filter((item) => item !== name)
        : [...previous, name]
    );
  };

  const handleAddToCart = () => {
    try {
      const pizza = {
        id: Date.now(),
        name: "Custom Pizza",
        type: "custom",
        size,
        crust,
        sauce,
        cheese,
        toppings: [...selectedToppings],
        quantity,
        unitPrice,
        totalPrice,
      };

      const existingCart = JSON.parse(
        localStorage.getItem("crustlyCart") || "[]"
      );

      if (!Array.isArray(existingCart)) {
        throw new Error("Invalid cart data");
      }

      existingCart.push(pizza);

      localStorage.setItem(
        "crustlyCart",
        JSON.stringify(existingCart)
      );

      updateCartCount();
      window.dispatchEvent(new Event("cartUpdated"));

      alert("Your custom pizza has been added to your cart!");
    } catch (error) {
      console.error("Unable to add pizza to cart:", error);
      alert("Something went wrong while adding your pizza.");
    }
  };

  return (
    <div className="builder-page">
      <header className="builder-header">
        <Link to="/" className="builder-logo">
          🍕 Crustly<span>.</span>
        </Link>

        <div className="builder-header-actions">
          <Link to="/dashboard" className="builder-back">
            <ArrowLeft size={17} />
            Dashboard
          </Link>

          <Link to="/cart" className="builder-cart-link">
            <ShoppingBag size={21} />
            <span>Cart</span>

            <span className="builder-cart-count">
              {cartCount > 99 ? "99+" : cartCount}
            </span>
          </Link>
        </div>
      </header>

      <main className="builder-container">
        <div className="builder-heading">
          <span>MAKE IT YOURS</span>
          <h1>
            Build Your Perfect <span>Pizza.</span>
          </h1>
          <p>
            Choose your favorite ingredients and create something delicious.
          </p>
        </div>

        <div className="builder-layout">
          <section className="builder-options">
            {[
              { number: "01", title: "Choose Your Size", description: "Select your pizza size.", items: sizes, selected: size, set: setSize },
              { number: "02", title: "Choose Your Crust", description: "Pick your favorite base.", items: crusts, selected: crust, set: setCrust },
              { number: "03", title: "Select Your Sauce", description: "Give your pizza its signature flavor.", items: sauces, selected: sauce, set: setSauce },
              { number: "04", title: "Choose Your Cheese", description: "Make every bite cheesy.", items: cheeses, selected: cheese, set: setCheese },
            ].map((group) => (
              <div className="builder-group" key={group.number}>
                <div className="builder-group-heading">
                  <span>{group.number}</span>
                  <div>
                    <h2>{group.title}</h2>
                    <p>{group.description}</p>
                  </div>
                </div>

                <div className={`builder-choice-grid ${group.number === "01" ? "size-grid" : ""}`}>
                  {group.items.map((item) => (
                    <button
                      type="button"
                      key={item.name}
                      className={`builder-choice ${group.selected === item.name ? "selected" : ""}`}
                      onClick={() => group.set(item.name)}
                    >
                      <strong>{item.name}</strong>
                      {item.description && <span>{item.description}</span>}
                      <b>
                        {item.price === 0 ? "Included" : `+${item.price} ETB`}
                      </b>
                    </button>
                  ))}
                </div>
              </div>
            ))}

            <div className="builder-group">
              <div className="builder-group-heading">
                <span>05</span>
                <div>
                  <h2>Choose Your Toppings</h2>
                  <p>Select as many as you like.</p>
                </div>
              </div>

              <div className="builder-toppings-grid">
                {toppings.map((item) => (
                  <button
                    type="button"
                    key={item.name}
                    className={`builder-topping ${selectedToppings.includes(item.name) ? "selected" : ""}`}
                    onClick={() => toggleTopping(item.name)}
                  >
                    <span>{item.emoji}</span>
                    <strong>{item.name}</strong>
                    <small>+{item.price} ETB</small>
                    {selectedToppings.includes(item.name) && <b>✓</b>}
                  </button>
                ))}
              </div>
            </div>
          </section>

          <aside className="builder-summary">
            <div className="builder-pizza-preview">🍕</div>
            <span className="summary-label">YOUR CREATION</span>
            <h2>Custom Pizza</h2>
            <p className="summary-description">{size} · {crust}</p>

            <div className="summary-details">
              <div><span>Size</span><strong>{size}</strong></div>
              <div><span>Crust</span><strong>{crust}</strong></div>
              <div><span>Sauce</span><strong>{sauce}</strong></div>
              <div><span>Cheese</span><strong>{cheese}</strong></div>
              <div><span>Toppings</span><strong>{selectedToppings.length} selected</strong></div>
            </div>

            {selectedToppings.length > 0 && (
              <div className="summary-toppings">
                {selectedToppings.join(", ")}
              </div>
            )}

            <div className="builder-quantity">
              <span>Quantity</span>
              <div>
                <button type="button" onClick={() => setQuantity(Math.max(1, quantity - 1))}>
                  <Minus size={15} />
                </button>
                <strong>{quantity}</strong>
                <button type="button" onClick={() => setQuantity(quantity + 1)}>
                  <Plus size={15} />
                </button>
              </div>
            </div>

            <div className="builder-total">
              <span>Total Price</span>
              <strong>{totalPrice.toLocaleString()} ETB</strong>
            </div>

            <button type="button" className="builder-add-cart" onClick={handleAddToCart}>
              <ShoppingBag size={18} />
              Add to Cart
            </button>

            <p className="builder-note">
              Freshly prepared just for you ❤️
            </p>
          </aside>
        </div>
      </main>
    </div>
  );
}

export default PizzaBuilder;
