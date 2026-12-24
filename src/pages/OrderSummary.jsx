
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Plus,
  Minus,
  Trash2,
  ShoppingBag,
} from "lucide-react";
import "./OrderSummary.css";

// Read the saved cart safely.
const getSavedCart = () => {
  try {
    const savedCart = JSON.parse(
      localStorage.getItem("crustlyCart") || "[]"
    );

    return Array.isArray(savedCart) ? savedCart : [];
  } catch {
    return [];
  }
};

// Get the price of one item, regardless of its cart type.
const getUnitPrice = (item) => {
  return Number(
    item.unitPrice ?? item.price ?? item.totalPrice ?? 0
  );
};

function OrderSummary() {
  const [cart, setCart] = useState(getSavedCart);

  const updateCart = (updatedCart) => {
    setCart(updatedCart);

    localStorage.setItem(
      "crustlyCart",
      JSON.stringify(updatedCart)
    );

    // Update the cart badge in the navbar and Pizza Builder.
    window.dispatchEvent(new Event("cartUpdated"));
  };

  const increaseQuantity = (index) => {
    const updated = [...cart];
    const item = updated[index];

    const unitPrice = getUnitPrice(item);
    const newQuantity = (Number(item.quantity) || 1) + 1;

    updated[index] = {
      ...item,
      unitPrice,
      quantity: newQuantity,
      totalPrice: unitPrice * newQuantity,
    };

    updateCart(updated);
  };

  const decreaseQuantity = (index) => {
    const updated = [...cart];
    const item = updated[index];
    const currentQuantity = Number(item.quantity) || 1;

    if (currentQuantity > 1) {
      const newQuantity = currentQuantity - 1;
      const unitPrice = getUnitPrice(item);

      updated[index] = {
        ...item,
        unitPrice,
        quantity: newQuantity,
        totalPrice: unitPrice * newQuantity,
      };
    } else {
      updated.splice(index, 1);
    }

    updateCart(updated);
  };

  const removeItem = (index) => {
    const updated = cart.filter((_, i) => i !== index);
    updateCart(updated);
  };

  const total = cart.reduce((sum, item) => {
    const unitPrice = getUnitPrice(item);
    const quantity = Number(item.quantity) || 1;

    return sum + unitPrice * quantity;
  }, 0);

  const totalItems = cart.reduce(
    (sum, item) => sum + (Number(item.quantity) || 1),
    0
  );

  return (
    <div className="cart-page">
      <header className="cart-header">
        <Link to="/" className="cart-logo">
          🍕 Crustly<span>.</span>
        </Link>

        <Link to="/pizza-builder" className="back-link">
          <ArrowLeft size={18} />
          Continue Shopping
        </Link>
      </header>

      <main className="cart-container">
        <div className="cart-title">
          <div>
            <p className="cart-eyebrow">YOUR ORDER</p>
            <h1>Shopping Cart</h1>
            <p>
              Review your delicious choices before checkout.
            </p>
          </div>

          <ShoppingBag size={35} />
        </div>

        {cart.length === 0 ? (
          <div className="empty-cart">
            <span>🍕</span>
            <h2>Your cart is empty</h2>
            <p>
              Looks like you haven't added any pizzas yet.
            </p>

            <Link to="/pizza-builder" className="shop-button">
              Build Your Pizza
            </Link>
          </div>
        ) : (
          <div className="cart-content">
            <div className="cart-items">

              <div className="cart-items-heading">
                <h2>Your Items</h2>
                <span>
                  {totalItems} {totalItems === 1 ? "item" : "items"}
                </span>
              </div>

              {cart.map((item, index) => {
                const unitPrice = getUnitPrice(item);
                const quantity = Number(item.quantity) || 1;
                const lineTotal = unitPrice * quantity;

                return (
                  <div
                    className="cart-item"
                    key={item.id ?? index}
                  >
                    <div className="cart-pizza-icon">
                      🍕
                    </div>

                    <div className="cart-item-info">
                      <h3>{item.name || "Custom Pizza"}</h3>

                      <p>
                        {item.size}
                        {item.crust && ` · ${item.crust}`}
                      </p>

                      {item.sauce && (
                        <p>
                          Sauce: {item.sauce}
                        </p>
                      )}

                      {item.cheese && (
                        <p>
                          Cheese: {item.cheese}
                        </p>
                      )}

                      {item.toppings?.length > 0 && (
                        <p className="cart-toppings">
                          Toppings:{" "}
                          {Array.isArray(item.toppings)
                            ? item.toppings.join(", ")
                            : item.toppings}
                        </p>
                      )}

                      <p className="cart-unit-price">
                        {unitPrice.toLocaleString()} ETB each
                      </p>

                      <strong className="cart-line-total">
                        {lineTotal.toLocaleString()} ETB
                      </strong>
                    </div>

                    <div className="cart-item-actions">
                      <div className="quantity-control">
                        <button
                          type="button"
                          onClick={() => decreaseQuantity(index)}
                          aria-label="Decrease quantity"
                        >
                          <Minus size={15} />
                        </button>

                        <span>{quantity}</span>

                        <button
                          type="button"
                          onClick={() => increaseQuantity(index)}
                          aria-label="Increase quantity"
                        >
                          <Plus size={15} />
                        </button>
                      </div>

                      <button
                        type="button"
                        className="remove-button"
                        onClick={() => removeItem(index)}
                      >
                        <Trash2 size={16} />
                        Remove
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <aside className="cart-summary">
              <h2>Order Summary</h2>

              <div className="summary-line">
                <span>Items ({totalItems})</span>
                <span>{total.toLocaleString()} ETB</span>
              </div>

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
                <strong>
                  {total.toLocaleString()} ETB
                </strong>
              </div>

              <Link
                to="/checkout"
                className="checkout-button"
              >
                Proceed to Checkout
              </Link>

              <p className="cart-note">
                Delivery charges will be added at checkout.
              </p>
            </aside>
          </div>
        )}
      </main>
    </div>
  );
}

export default OrderSummary;
