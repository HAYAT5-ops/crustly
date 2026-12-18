
import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Plus, Minus, Trash2, ShoppingBag } from "lucide-react";
import "./OrderSummary.css";

function OrderSummary() {
  const [cart, setCart] = useState(() =>
    JSON.parse(localStorage.getItem("crustlyCart") || "[]")
  );

  const updateCart = (updatedCart) => {
    setCart(updatedCart);
    localStorage.setItem("crustlyCart", JSON.stringify(updatedCart));
  };

  const increaseQuantity = (index) => {
    const updated = [...cart];
    updated[index].quantity += 1;
    updateCart(updated);
  };

  const decreaseQuantity = (index) => {
    const updated = [...cart];
    if (updated[index].quantity > 1) {
      updated[index].quantity -= 1;
    } else {
      updated.splice(index, 1);
    }
    updateCart(updated);
  };

  const removeItem = (index) => {
    updateCart(cart.filter((_, i) => i !== index));
  };

  const total = cart.reduce(
    (sum, item) => sum + item.totalPrice * item.quantity,
    0
  );

  return (
    <div className="cart-page">
      <header className="cart-header">
        <Link to="/" className="cart-logo">🍕 Crustly<span>.</span></Link>
        <Link to="/pizza-builder" className="back-link">
          <ArrowLeft size={18} /> Continue Shopping
        </Link>
      </header>

      <main className="cart-container">
        <div className="cart-title">
          <div>
            <p className="cart-eyebrow">YOUR ORDER</p>
            <h1>Shopping Cart</h1>
            <p>Review your delicious choices before checkout.</p>
          </div>
          <ShoppingBag size={35} />
        </div>

        {cart.length === 0 ? (
          <div className="empty-cart">
            <span>🍕</span>
            <h2>Your cart is empty</h2>
            <p>Looks like you haven't added any pizzas yet.</p>
            <Link to="/pizza-builder" className="shop-button">
              Build Your Pizza
            </Link>
          </div>
        ) : (
          <div className="cart-content">
            <div className="cart-items">
              {cart.map((item, index) => (
                <div className="cart-item" key={index}>
                  <div className="cart-pizza-icon">🍕</div>

                  <div className="cart-item-info">
                    <h3>{item.name || "Custom Pizza"}</h3>
                    <p>{item.size} · {item.crust} Crust</p>
                    <p>{item.sauce} Sauce · {item.cheese}</p>
                    <strong>{item.totalPrice.toLocaleString()} ETB</strong>
                  </div>

                  <div className="cart-item-actions">
                    <div className="quantity-control">
                      <button onClick={() => decreaseQuantity(index)}>
                        <Minus size={15} />
                      </button>
                      <span>{item.quantity}</span>
                      <button onClick={() => increaseQuantity(index)}>
                        <Plus size={15} />
                      </button>
                    </div>
                    <button
                      className="remove-button"
                      onClick={() => removeItem(index)}
                    >
                      <Trash2 size={16} /> Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <aside className="cart-summary">
              <h2>Order Summary</h2>
              <div className="summary-line">
                <span>Subtotal</span>
                <span>{total.toLocaleString()} ETB</span>
              </div>
              <div className="summary-line">
                <span>Delivery Fee</span>
                <span>To be calculated</span>
              </div>
              <div className="summary-total">
                <span>Total</span>
                <strong>{total.toLocaleString()} ETB</strong>
              </div>
              <Link to="/checkout" className="checkout-button">
  Proceed to Checkout
</Link>
              <p className="cart-note">Delivery charges will be added at checkout.</p>
            </aside>
          </div>
        )}
      </main>
    </div>
  );
}

export default OrderSummary;
