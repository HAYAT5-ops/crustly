
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  MapPin,
  Phone,
  User,
  CreditCard,
  Banknote,
  ShoppingBag,
  CheckCircle,
  Truck,
} from "lucide-react";
import "./Checkout.css";

const DELIVERY_FEE = 80;

function Checkout() {
  const [cart] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("crustlyCart")) || [];
    } catch {
      return [];
    }
  });

  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    address: "",
    instructions: "",
  });

  const [payment, setPayment] = useState("cash");
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [orderId, setOrderId] = useState("");

  const getQuantity = (item) => Number(item.quantity) || 1;

  const getItemPrice = (item) => {
    const quantity = getQuantity(item);

    if (item.unitPrice != null) return Number(item.unitPrice);
    if (item.price != null) return Number(item.price);

    // If totalPrice is the line total, convert it to a unit price.
    if (item.totalPrice != null) {
      return Number(item.totalPrice) / quantity;
    }

    return 0;
  };

  const subtotal = cart.reduce(
    (total, item) => total + getItemPrice(item) * getQuantity(item),
    0
  );

  const total = subtotal + (cart.length > 0 ? DELIVERY_FEE : 0);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (cart.length === 0) {
      alert("Your cart is empty. Please add a pizza first.");
      return;
    }

    const newOrderId = `CR-${Date.now().toString().slice(-6)}`;

    const newOrder = {
      id: newOrderId,
      customer: form.fullName,
      phone: form.phone,
      address: form.address,
      instructions: form.instructions,
      paymentMethod: payment,
      items: cart,
      subtotal,
      deliveryFee: DELIVERY_FEE,
      total,
      status: "Confirmed",
      date: new Date().toLocaleDateString(),
    };

    try {
      const existingOrders = JSON.parse(
        localStorage.getItem("crustlyOrders") || "[]"
      );

      localStorage.setItem(
        "crustlyOrders",
        JSON.stringify([newOrder, ...existingOrders])
      );

      localStorage.setItem("crustlyLatestOrder", JSON.stringify(newOrder));
      localStorage.removeItem("crustlyCart");

      setOrderId(newOrderId);
      setOrderPlaced(true);
    } catch {
      alert("We couldn't save your demo order. Please try again.");
    }
  };

  if (orderPlaced) {
    return (
      <div className="checkout-success">
        <div className="success-card">
          <div className="success-icon">
            <CheckCircle size={54} />
          </div>

          <p className="success-label">ORDER CONFIRMED</p>
          <h1>Thank you for your order!</h1>
          <p className="success-description">
            Your Crustly order has been recorded. We're getting things ready.
          </p>

          <div className="success-order-number">
            <span>ORDER NUMBER</span>
            <strong>{orderId}</strong>
          </div>

          <div className="success-info">
            <Truck size={21} />
            <span>
              Payment: {payment === "cash" ? "Cash on Delivery" : "Card Payment (demo only)"}
            </span>
          </div>

          <p className="demo-note">
            This is a frontend demo. No real payment has been processed.
          </p>

          <Link to="/dashboard" className="success-home-btn">
            Back to Dashboard
          </Link>
          <Link to="/" className="success-menu-link">
            Return to Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="checkout-page">
      <header className="checkout-header">
        <Link to="/cart" className="checkout-back">
          <ArrowLeft size={19} />
          Back to Cart
        </Link>

        <Link to="/" className="checkout-logo">
          crustly<span>.</span>
        </Link>

        <div className="secure-checkout">
          <ShoppingBag size={17} />
          Checkout
        </div>
      </header>

      <main className="checkout-container">
        <div className="checkout-heading">
          <p>ALMOST THERE!</p>
          <h1>Complete your order</h1>
          <span>Just a few details and your pizza will be on its way.</span>
        </div>

        {cart.length === 0 ? (
          <div className="checkout-empty">
            <ShoppingBag size={45} />
            <h2>Your cart is empty</h2>
            <p>Add something delicious before checking out.</p>
            <Link to="/pizza-builder">Build Your Pizza</Link>
          </div>
        ) : (
          <form className="checkout-grid" onSubmit={handleSubmit}>
            <div className="checkout-form-column">
              <section className="checkout-section">
                <div className="section-heading">
                  <span className="section-number">01</span>
                  <div>
                    <h2>Delivery information</h2>
                    <p>Where should we deliver your pizza?</p>
                  </div>
                </div>

                <label className="checkout-label">
                  Full name
                  <div className="checkout-input-wrap">
                    <User size={19} />
                    <input
                      type="text"
                      name="fullName"
                      placeholder="Enter your full name"
                      value={form.fullName}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </label>

                <label className="checkout-label">
                  Phone number
                  <div className="checkout-input-wrap">
                    <Phone size={19} />
                    <input
                      type="tel"
                      name="phone"
                      placeholder="e.g. 09XXXXXXXX"
                      value={form.phone}
                      onChange={handleChange}
                      pattern="(\+251|0)?[0-9]{9}"
                      title="Enter a valid Ethiopian phone number"
                      required
                    />
                  </div>
                </label>

                <label className="checkout-label">
                  Delivery address
                  <div className="checkout-input-wrap">
                    <MapPin size={19} />
                    <input
                      type="text"
                      name="address"
                      placeholder="Street, area, building or landmark"
                      value={form.address}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </label>

                <label className="checkout-label">
                  Delivery instructions <span>(Optional)</span>
                  <textarea
                    name="instructions"
                    placeholder="Anything our delivery person should know?"
                    value={form.instructions}
                    onChange={handleChange}
                    rows="3"
                  />
                </label>
              </section>

              <section className="checkout-section">
                <div className="section-heading">
                  <span className="section-number">02</span>
                  <div>
                    <h2>Payment method</h2>
                    <p>Choose how you want to pay.</p>
                  </div>
                </div>

                <div className="payment-options">
                  <label className={`payment-option ${payment === "cash" ? "selected" : ""}`}>
                    <input
                      type="radio"
                      name="payment"
                      value="cash"
                      checked={payment === "cash"}
                      onChange={(e) => setPayment(e.target.value)}
                    />
                    <Banknote size={25} />
                    <div>
                      <strong>Cash on Delivery</strong>
                      <span>Pay when your order arrives.</span>
                    </div>
                    {payment === "cash" && <CheckCircle className="payment-check" size={20} />}
                  </label>

                  <label className={`payment-option ${payment === "card" ? "selected" : ""}`}>
                    <input
                      type="radio"
                      name="payment"
                      value="card"
                      checked={payment === "card"}
                      onChange={(e) => setPayment(e.target.value)}
                    />
                    <CreditCard size={25} />
                    <div>
                      <strong>Card Payment</strong>
                      <span>Payment integration will be added later.</span>
                    </div>
                    {payment === "card" && <CheckCircle className="payment-check" size={20} />}
                  </label>
                </div>
              </section>
            </div>

            <aside className="checkout-summary">
              <h2>Order summary</h2>
              <p className="summary-subtitle">Your delicious choices</p>

              <div className="checkout-items">
                {cart.map((item, index) => (
                  <div className="checkout-item" key={item.id || index}>
                    <div className="checkout-item-image">
                      <ShoppingBag size={22} />
                    </div>
                    <div className="checkout-item-details">
                      <strong>
                        {item.name || `${item.size || "Custom"} Pizza`}
                      </strong>
                      <span>
                        {item.size || "Custom"} · Qty {getQuantity(item)}
                      </span>
                    </div>
                    <strong className="checkout-item-price">
                      {(getItemPrice(item) * getQuantity(item)).toLocaleString()} ETB
                    </strong>
                  </div>
                ))}
              </div>

              <div className="summary-calculations">
                <div>
                  <span>Subtotal</span>
                  <strong>{subtotal.toLocaleString()} ETB</strong>
                </div>
                <div>
                  <span>Delivery fee</span>
                  <strong>{DELIVERY_FEE.toLocaleString()} ETB</strong>
                </div>
                <div className="summary-total">
                  <span>Total</span>
                  <strong>{total.toLocaleString()} ETB</strong>
                </div>
              </div>

              <button type="submit" className="place-order-btn">
                Place Order <span>→</span>
              </button>

              <p className="checkout-terms">
                By placing your order, you agree to our terms and conditions.
              </p>

              <div className="checkout-delivery-note">
                <Truck size={20} />
                <span>Delivery available in Addis Ababa.</span>
              </div>
            </aside>
          </form>
        )}
      </main>
    </div>
  );
}

export default Checkout;
