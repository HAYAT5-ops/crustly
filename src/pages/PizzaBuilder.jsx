
import { useState } from "react";
import { Link } from "react-router-dom";
import { ShoppingBag, ArrowLeft, Plus, Minus } from "lucide-react";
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

  const selectedSize = sizes.find((item) => item.name === size);
  const selectedCrust = crusts.find((item) => item.name === crust);
  const selectedSauce = sauces.find((item) => item.name === sauce);
  const selectedCheese = cheeses.find((item) => item.name === cheese);

  const toppingsPrice = toppings
    .filter((item) => selectedToppings.includes(item.name))
    .reduce((total, item) => total + item.price, 0);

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
    const pizza = {
      size,
      crust,
      sauce,
      cheese,
      toppings: selectedToppings,
      quantity,
      unitPrice,
      totalPrice,
    };

    const existingCart = JSON.parse(localStorage.getItem("crustlyCart") || "[]");
    existingCart.push({ ...pizza, id: Date.now() });
    localStorage.setItem("crustlyCart", JSON.stringify(existingCart));

    alert("Your custom pizza has been added to your cart!");
  };

  return (
    <div className="builder-page">
      <header className="builder-header">
        <Link to="/" className="builder-logo">🍕 Crustly<span>.</span></Link>
        <Link to="/dashboard" className="builder-back">
          <ArrowLeft size={17} /> Dashboard
        </Link>
      </header>

      <main className="builder-container">
        <div className="builder-heading">
          <span>MAKE IT YOURS</span>
          <h1>Build Your Perfect <span>Pizza.</span></h1>
          <p>Choose your favorite ingredients and create something delicious.</p>
        </div>

        <div className="builder-layout">
          <section className="builder-options">

            <div className="builder-group">
              <div className="builder-group-heading">
                <span>01</span>
                <div><h2>Choose Your Size</h2><p>Select your pizza size.</p></div>
              </div>
              <div className="builder-choice-grid size-grid">
                {sizes.map((item) => (
                  <button
                    key={item.name}
                    className={`builder-choice ${size === item.name ? "selected" : ""}`}
                    onClick={() => setSize(item.name)}
                  >
                    <strong>{item.name}</strong>
                    <span>{item.description}</span>
                    <b>{item.price} ETB</b>
                  </button>
                ))}
              </div>
            </div>

            <div className="builder-group">
              <div className="builder-group-heading">
                <span>02</span>
                <div><h2>Choose Your Crust</h2><p>Pick your favorite base.</p></div>
              </div>
              <div className="builder-choice-grid">
                {crusts.map((item) => (
                  <button
                    key={item.name}
                    className={`builder-choice ${crust === item.name ? "selected" : ""}`}
                    onClick={() => setCrust(item.name)}
                  >
                    <strong>{item.name}</strong>
                    <b>{item.price === 0 ? "Included" : `+${item.price} ETB`}</b>
                  </button>
                ))}
              </div>
            </div>

            <div className="builder-group">
              <div className="builder-group-heading">
                <span>03</span>
                <div><h2>Select Your Sauce</h2><p>Give your pizza its signature flavor.</p></div>
              </div>
              <div className="builder-choice-grid">
                {sauces.map((item) => (
                  <button
                    key={item.name}
                    className={`builder-choice ${sauce === item.name ? "selected" : ""}`}
                    onClick={() => setSauce(item.name)}
                  >
                    <strong>{item.name}</strong>
                    <b>{item.price === 0 ? "Included" : `+${item.price} ETB`}</b>
                  </button>
                ))}
              </div>
            </div>

            <div className="builder-group">
              <div className="builder-group-heading">
                <span>04</span>
                <div><h2>Choose Your Cheese</h2><p>Make every bite cheesy.</p></div>
              </div>
              <div className="builder-choice-grid">
                {cheeses.map((item) => (
                  <button
                    key={item.name}
                    className={`builder-choice ${cheese === item.name ? "selected" : ""}`}
                    onClick={() => setCheese(item.name)}
                  >
                    <strong>{item.name}</strong>
                    <b>{item.price === 0 ? "Included" : `+${item.price} ETB`}</b>
                  </button>
                ))}
              </div>
            </div>

            <div className="builder-group">
              <div className="builder-group-heading">
                <span>05</span>
                <div><h2>Choose Your Toppings</h2><p>Select as many as you like.</p></div>
              </div>
              <div className="builder-toppings-grid">
                {toppings.map((item) => (
                  <button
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
            <p className="summary-description">
              {size} · {crust}
            </p>

            <div className="summary-details">
              <div><span>Size</span><strong>{size}</strong></div>
              <div><span>Crust</span><strong>{crust}</strong></div>
              <div><span>Sauce</span><strong>{sauce}</strong></div>
              <div><span>Cheese</span><strong>{cheese}</strong></div>
              <div>
                <span>Toppings</span>
                <strong>{selectedToppings.length} selected</strong>
              </div>
            </div>

            {selectedToppings.length > 0 && (
              <div className="summary-toppings">
                {selectedToppings.join(", ")}
              </div>
            )}

            <div className="builder-quantity">
              <span>Quantity</span>
              <div>
                <button onClick={() => setQuantity(Math.max(1, quantity - 1))}>
                  <Minus size={15} />
                </button>
                <strong>{quantity}</strong>
                <button onClick={() => setQuantity(quantity + 1)}>
                  <Plus size={15} />
                </button>
              </div>
            </div>

            <div className="builder-total">
              <span>Total Price</span>
              <strong>{totalPrice.toLocaleString()} ETB</strong>
            </div>

            <button className="builder-add-cart" onClick={handleAddToCart}>
              <ShoppingBag size={18} /> Add to Cart
            </button>

            <p className="builder-note">Freshly prepared just for you ❤️</p>
          </aside>
        </div>
      </main>
    </div>
  );
}

export default PizzaBuilder;
