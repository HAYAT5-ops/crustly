
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle,
  Clock,
  ChefHat,
  Bike,
  PackageCheck,
  MapPin
} from "lucide-react";
import "./OrderTracking.css";

function OrderTracking() {
  const steps = [
    { title: "Order Confirmed", description: "Your order has been received.", icon: CheckCircle, done: true },
    { title: "Preparing Your Pizza", description: "Our chefs are preparing your pizza.", icon: ChefHat, done: true },
    { title: "Out for Delivery", description: "Your pizza is on its way.", icon: Bike, done: false },
    { title: "Delivered", description: "Enjoy your delicious pizza!", icon: PackageCheck, done: false }
  ];

  return (
    <div className="tracking-page">
      <header className="tracking-header">
        <Link to="/" className="tracking-logo">🍕 Crustly<span>.</span></Link>
        <Link to="/dashboard" className="tracking-back">
          <ArrowLeft size={17} /> Dashboard
        </Link>
      </header>

      <main className="tracking-container">
        <div className="tracking-heading">
          <p>ORDER UPDATES</p>
          <h1>Track Your Order</h1>
          <span>Follow your pizza's journey to your doorstep.</span>
        </div>

        <section className="tracking-card">
          <div className="tracking-order-info">
            <div>
              <span>ORDER NUMBER</span>
              <h3>#CR-2026-001</h3>
            </div>
            <div className="tracking-status">Preparing</div>
          </div>

          <div className="tracking-delivery-info">
            <div className="delivery-icon"><Clock size={22} /></div>
            <div>
              <span>ESTIMATED DELIVERY</span>
              <h3>30–45 minutes</h3>
            </div>
          </div>

          <div className="tracking-progress">
            <h2>Delivery Progress</h2>

            <div className="tracking-steps">
              {steps.map((step, index) => {
                const Icon = step.icon;

                return (
                  <div className="tracking-step" key={index}>
                    <div className={`step-icon ${step.done ? "completed" : ""}`}>
                      <Icon size={21} />
                    </div>
                    <div className="step-details">
                      <h3>{step.title}</h3>
                      <p>{step.description}</p>
                    </div>
                    {step.done && <CheckCircle className="step-check" size={18} />}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="tracking-address">
            <MapPin size={21} />
            <div>
              <h3>Delivery Location</h3>
              <p>Your delivery address will appear here.</p>
            </div>
          </div>
        </section>

        <Link to="/cart" className="tracking-cart-link">
          Back to Shopping Cart
        </Link>
      </main>
    </div>
  );
}

export default OrderTracking;
