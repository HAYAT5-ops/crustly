
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  MapPin,
  Banknote,
  Smartphone,
  Building2,
  CreditCard,
  ShoppingBag,
  CheckCircle,
  Truck,
  Plus,
  LoaderCircle,
  Copy,
  Clock,
  AlertCircle,
} from "lucide-react";

import api from "../services/api";
import "./Checkout.css";

const DELIVERY_FEE = 80;

function Checkout() {
  const navigate = useNavigate();

  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("crustlyCart")) || [];
    } catch {
      return [];
    }
  });

  const [addresses, setAddresses] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState("");

  const [newAddress, setNewAddress] = useState({
    label: "Home",
    street_address: "",
    city: "Addis Ababa",
    additional_info: "",
    is_default: false,
  });

  const [showAddressForm, setShowAddressForm] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("cash_on_delivery");

  const [instructions, setInstructions] = useState("");
  const [loading, setLoading] = useState(true);
  const [savingAddress, setSavingAddress] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState("");
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [orderId, setOrderId] = useState("");
  const [orderDatabaseId, setOrderDatabaseId] = useState(null);
  const [orderTotal, setOrderTotal] = useState(0);
  const [orderPaymentMethod, setOrderPaymentMethod] = useState("");

  // Telebirr states
  const [paymentInstructions, setPaymentInstructions] = useState(null);
  const [paymentInstructionsError, setPaymentInstructionsError] = useState("");
  const [transactionReference, setTransactionReference] = useState("");
  const [referenceSubmitting, setReferenceSubmitting] = useState(false);
  const [referenceSubmitted, setReferenceSubmitted] = useState(false);
  const [referenceError, setReferenceError] = useState("");

  const getQuantity = (item) => Number(item.quantity) || 1;

  const getItemPrice = (item) => {
    if (item.totalPrice !== undefined) {
      return Number(item.totalPrice) || 0;
    }

    if (item.unitPrice !== undefined) {
      return (Number(item.unitPrice) || 0) * getQuantity(item);
    }

    return (Number(item.price) || 0) * getQuantity(item);
  };

  const subtotal = cart.reduce(
    (sum, item) => sum + getItemPrice(item),
    0
  );

  const total = subtotal + DELIVERY_FEE;

  useEffect(() => {
    const token =
      localStorage.getItem("crustlyCustomerToken") ||
      sessionStorage.getItem("crustlyCustomerToken");

    if (!token) {
      navigate("/login");
      return;
    }

    if (cart.length === 0) {
      navigate("/cart");
      return;
    }

    loadAddresses();
  }, []);

  const loadAddresses = async () => {
    try {
      setLoading(true);

      const response = await api.get("/addresses");
      const customerAddresses = response.data.addresses || [];

      setAddresses(customerAddresses);

      const defaultAddress = customerAddresses.find(
        (address) => address.is_default
      );

      if (defaultAddress) {
        setSelectedAddress(String(defaultAddress.id));
      } else if (customerAddresses.length > 0) {
        setSelectedAddress(String(customerAddresses[0].id));
      } else {
        setShowAddressForm(true);
      }
    } catch (err) {
      console.error("Address loading error:", err);
      setError(
        err.response?.data?.message ||
          "Unable to load your delivery addresses."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleAddressChange = (e) => {
    const { name, value, type, checked } = e.target;

    setNewAddress((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSaveAddress = async (e) => {
    e.preventDefault();
    setError("");

    if (!newAddress.street_address.trim()) {
      setError("Please enter your delivery address.");
      return;
    }

    try {
      setSavingAddress(true);

      const response = await api.post("/addresses", newAddress);

      const savedAddress =
        response.data.address ||
        response.data.newAddress;

      if (savedAddress) {
        setAddresses((previous) => [...previous, savedAddress]);
        setSelectedAddress(String(savedAddress.id));
      } else {
        await loadAddresses();
      }

      setShowAddressForm(false);

      setNewAddress({
        label: "Home",
        street_address: "",
        city: "Addis Ababa",
        additional_info: "",
        is_default: false,
      });
    } catch (err) {
      console.error("Address saving error:", err);
      setError(
        err.response?.data?.message ||
          "Unable to save your delivery address."
      );
    } finally {
      setSavingAddress(false);
    }
  };

  const prepareOrderItems = () => {
    return cart.map((item) => {
      const quantity = getQuantity(item);

      if (!item.product_id && !item.productId) {
        return {
          quantity,
          customization: {
            size: item.size,

            crust:
              {
                "Thin Crust": "Thin",
                "Classic Crust": "Classic",
                "Stuffed Crust": "Stuffed",
              }[item.crust] || item.crust,

            sauce:
              {
                "Tomato Sauce": "Tomato",
                "BBQ Sauce": "BBQ",
                "Alfredo Sauce": "Alfredo",
              }[item.sauce] || item.sauce,

            cheese: item.cheese,
          },
          toppings: item.toppings || [],
        };
      }

      return {
        product_id: item.product_id || item.productId,
        quantity,
        selected_toppings:
          item.selected_toppings ||
          item.selectedToppings ||
          [],
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!selectedAddress) {
      setError("Please select or add a delivery address.");
      return;
    }

    if (
      paymentMethod !== "cash_on_delivery" &&
      paymentMethod !== "telebirr_manual"
    ) {
      setError("Please select a valid payment method.");
      return;
    }

    try {
      setSubmitting(true);

      const orderData = {
        address_id: Number(selectedAddress),
        items: prepareOrderItems(),
        payment_method: paymentMethod,
        notes: instructions.trim(),
      };

      const response = await api.post("/orders", orderData);

      const createdOrder = response.data.order;

      const reference =
        createdOrder?.order_number ||
        createdOrder?.id ||
        response.data.order_number ||
        response.data.orderId;

      const finalTotal =
        Number(createdOrder?.total_amount) || total;

      setOrderId(reference || "Confirmed");
      setOrderDatabaseId(createdOrder?.id || null);
      setOrderTotal(finalTotal);
      setOrderPaymentMethod(paymentMethod);

      // Clear cart after successful order creation.
      localStorage.removeItem("crustlyCart");
      setCart([]);

      localStorage.setItem(
        "crustlyLatestOrder",
        JSON.stringify(createdOrder || response.data)
      );

      // Load Telebirr payment instructions.
      if (paymentMethod === "telebirr_manual") {
        try {
          const instructionResponse = await api.get(
            "/payments/instructions"
          );

          setPaymentInstructions(instructionResponse.data);
        } catch (instructionError) {
          console.error(
            "Telebirr instructions error:",
            instructionError
          );

          setPaymentInstructionsError(
            "Unable to load Telebirr account details. Please contact Crustly support."
          );
        }
      }

      setOrderPlaced(true);
    } catch (err) {
      console.error("Order submission error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to place your order. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitReference = async (e) => {
    e.preventDefault();
    setReferenceError("");

    const reference = transactionReference.trim();

    if (!reference) {
      setReferenceError(
        "Please enter your Telebirr transaction reference."
      );
      return;
    }

    if (!orderDatabaseId) {
      setReferenceError(
        "Order information is missing. Please contact support."
      );
      return;
    }

    try {
      setReferenceSubmitting(true);

      // Correct backend endpoint.
      const response = await api.post(
        `/payments/${orderDatabaseId}/reference`,
        {
          transaction_reference: reference,
        }
      );

      setReferenceSubmitted(true);
      setTransactionReference("");

      const latestOrder = JSON.parse(
        localStorage.getItem("crustlyLatestOrder") || "{}"
      );

      localStorage.setItem(
        "crustlyLatestOrder",
        JSON.stringify({
          ...latestOrder,
          payment_status: "submitted",
        })
      );

      console.log(response.data.message);
    } catch (err) {
      console.error("Reference submission error:", err);

      setReferenceError(
        err.response?.data?.message ||
          "Unable to submit your transaction reference. Please try again."
      );
    } finally {
      setReferenceSubmitting(false);
    }
  };

  const copyAccountNumber = async () => {
    if (!paymentInstructions?.account_number) return;

    try {
      await navigator.clipboard.writeText(
        paymentInstructions.account_number
      );
    } catch (err) {
      console.error("Unable to copy account number:", err);
    }
  };

  if (loading) {
    return (
      <div className="checkout-page">
        <div className="checkout-container">
          <LoaderCircle className="loading-spinner" size={32} />
          <p>Loading checkout...</p>
        </div>
      </div>
    );
  }

  if (orderPlaced) {
    const isTelebirr = orderPaymentMethod === "telebirr_manual";

    return (
      <div className="checkout-page">
        <div className="checkout-success">
          <div className="success-card">
            <CheckCircle size={65} color="#2e9d61" />

            <h1>Order Placed Successfully!</h1>

            <p>
              Thank you for ordering from Crustly.
              {isTelebirr
                ? " Complete your Telebirr payment using the instructions below."
                : " Your pizza order has been received."}
            </p>

            <div className="success-order-details">
              <div>
                <span>Order reference</span>
                <strong>{orderId}</strong>
              </div>

              <div>
                <span>Total amount</span>
                <strong>
                  ETB {orderTotal.toLocaleString()}
                </strong>
              </div>

              <div>
                <span>Payment method</span>
                <strong>
                  {isTelebirr ? "Telebirr" : "Cash on Delivery"}
                </strong>
              </div>
            </div>

            {isTelebirr ? (
              <div className="telebirr-payment-panel">
                <div className="telebirr-panel-heading">
                  <Smartphone size={27} />
                  <div>
                    <h2>Pay with Telebirr</h2>
                    <p>
                      Follow these steps to complete your payment.
                    </p>
                  </div>
                </div>

                {paymentInstructionsError ? (
                  <div className="checkout-error">
                    {paymentInstructionsError}
                  </div>
                ) : paymentInstructions ? (
                  <>
                    {!paymentInstructions.account_name ||
                    !paymentInstructions.account_number ? (
                      <div className="checkout-error">
                        Telebirr account details have not been configured.
                        Please contact Crustly support before transferring
                        money.
                      </div>
                    ) : (
                      <div className="telebirr-account-details">
                        <div>
                          <span>Account name</span>
                          <strong>
                            {paymentInstructions.account_name}
                          </strong>
                        </div>

                        <div>
                          <span>Telebirr number</span>
                          <div className="telebirr-number-row">
                            <strong>
                              {paymentInstructions.account_number}
                            </strong>

                            <button
                              type="button"
                              onClick={copyAccountNumber}
                              className="copy-account-btn"
                              title="Copy account number"
                            >
                              <Copy size={16} />
                              Copy
                            </button>
                          </div>
                        </div>

                        <div className="telebirr-amount">
                          <span>Amount to transfer</span>
                          <strong>
                            ETB {orderTotal.toLocaleString()}
                          </strong>
                        </div>
                      </div>
                    )}

                    <ol className="telebirr-steps">
                      <li>Open your Telebirr app.</li>
                      <li>
                        Transfer the exact amount shown above to the
                        account number.
                      </li>
                      <li>Complete the transfer in Telebirr.</li>
                      <li>
                        Enter the transaction reference below.
                      </li>
                    </ol>
                  </>
                ) : (
                  <p>Loading Telebirr account details...</p>
                )}

                {referenceSubmitted ? (
                  <div className="payment-submitted-message">
                    <Clock size={24} />
                    <div>
                      <strong>Payment awaiting verification</strong>
                      <p>
                        Your transaction reference has been submitted.
                        Crustly's admin will check the transfer before
                        confirming your payment.
                      </p>
                    </div>
                  </div>
                ) : (
                  <form
                    className="telebirr-reference-form"
                    onSubmit={handleSubmitReference}
                  >
                    <h3>Submit transaction reference</h3>

                    <label htmlFor="transactionReference">
                      Telebirr transaction reference
                    </label>

                    <input
                      id="transactionReference"
                      type="text"
                      value={transactionReference}
                      onChange={(e) =>
                        setTransactionReference(e.target.value)
                      }
                      placeholder="Enter your transaction reference"
                      maxLength={100}
                      required
                    />

                    {referenceError && (
                      <div className="checkout-error">
                        {referenceError}
                      </div>
                    )}

                    <button
                      type="submit"
                      className="place-order-btn"
                      disabled={
                        referenceSubmitting ||
                        !paymentInstructions?.account_number
                      }
                    >
                      {referenceSubmitting ? (
                        <>
                          <LoaderCircle
                            size={19}
                            className="loading-spinner"
                          />
                          Submitting...
                        </>
                      ) : (
                        "Submit Transaction Reference"
                      )}
                    </button>

                    <p className="telebirr-warning">
                      <AlertCircle size={16} />
                      Submitting a reference does not automatically
                      confirm payment. Your transfer must be verified
                      by Crustly.
                    </p>
                  </form>
                )}
              </div>
            ) : (
              <p>
                Please prepare your payment when your order arrives.
              </p>
            )}

            <Link to="/orders" className="place-order-btn">
              View My Orders
            </Link>

            <Link to="/" className="continue-shopping">
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="checkout-page">
      <header className="checkout-header">
        <Link to="/cart" className="checkout-back">
          <ArrowLeft size={20} />
          Back to Cart
        </Link>

        <Link to="/" className="checkout-logo">
          🍕 Crustly
        </Link>

        <div className="secure-checkout">
          <CheckCircle size={16} />
          Secure Checkout
        </div>
      </header>

      <main className="checkout-container">
        <div className="checkout-heading">
          <h1>Checkout</h1>
          <p>Complete your order and get your pizza delivered.</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="checkout-grid">
            <div className="checkout-form-column">

              {/* DELIVERY ADDRESS */}
              <section className="checkout-section">
                <div className="section-heading">
                  <span className="section-number">01</span>
                  <div>
                    <h2>Delivery address</h2>
                    <p>Where should we deliver your order?</p>
                  </div>
                </div>

                {addresses.length > 0 && (
                  <div className="address-list">
                    {addresses.map((address) => (
                      <label
                        key={address.id}
                        className={`address-option ${
                          selectedAddress === String(address.id)
                            ? "selected"
                            : ""
                        }`}
                      >
                        <input
                          type="radio"
                          name="deliveryAddress"
                          value={address.id}
                          checked={
                            selectedAddress === String(address.id)
                          }
                          onChange={(e) =>
                            setSelectedAddress(e.target.value)
                          }
                        />

                        <MapPin size={22} />

                        <div>
                          <strong>{address.label}</strong>
                          <p>{address.street_address}</p>
                          <span>{address.city}</span>

                          {address.additional_info && (
                            <p>{address.additional_info}</p>
                          )}
                        </div>

                        {selectedAddress === String(address.id) && (
                          <CheckCircle
                            className="payment-check"
                            size={20}
                          />
                        )}
                      </label>
                    ))}
                  </div>
                )}

                {!showAddressForm && (
                  <button
                    type="button"
                    className="add-address-btn"
                    onClick={() => setShowAddressForm(true)}
                  >
                    <Plus size={18} />
                    Add New Address
                  </button>
                )}

                {showAddressForm && (
                  <div className="new-address-form">
                    <h3>Add a delivery address</h3>

                    <label>
                      Address label
                      <select
                        name="label"
                        value={newAddress.label}
                        onChange={handleAddressChange}
                      >
                        <option value="Home">Home</option>
                        <option value="Work">Work</option>
                        <option value="Other">Other</option>
                      </select>
                    </label>

                    <label>
                      Street address *
                      <input
                        type="text"
                        name="street_address"
                        value={newAddress.street_address}
                        onChange={handleAddressChange}
                        placeholder="Enter your street or area"
                        required
                      />
                    </label>

                    <label>
                      City
                      <input
                        type="text"
                        name="city"
                        value={newAddress.city}
                        onChange={handleAddressChange}
                        required
                      />
                    </label>

                    <label>
                      Additional information
                      <textarea
                        name="additional_info"
                        value={newAddress.additional_info}
                        onChange={handleAddressChange}
                        placeholder="Apartment, building, nearby landmark..."
                        rows={3}
                      />
                    </label>

                    <label className="default-address-checkbox">
                      <input
                        type="checkbox"
                        name="is_default"
                        checked={newAddress.is_default}
                        onChange={handleAddressChange}
                      />
                      Set as my default address
                    </label>

                    <div className="address-form-actions">
                      <button
                        type="button"
                        onClick={() => setShowAddressForm(false)}
                      >
                        Cancel
                      </button>

                      <button
                        type="button"
                        onClick={handleSaveAddress}
                        disabled={savingAddress}
                      >
                        {savingAddress
                          ? "Saving..."
                          : "Save Address"}
                      </button>
                    </div>
                  </div>
                )}
              </section>

              {/* PAYMENT METHOD */}
              <section className="checkout-section">
                <div className="section-heading">
                  <span className="section-number">02</span>
                  <div>
                    <h2>Payment method</h2>
                    <p>Choose how you want to pay.</p>
                  </div>
                </div>

                <div className="payment-options">
                  <label
                    className={`payment-option ${
                      paymentMethod === "cash_on_delivery"
                        ? "selected"
                        : ""
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment"
                      value="cash_on_delivery"
                      checked={
                        paymentMethod === "cash_on_delivery"
                      }
                      onChange={(e) =>
                        setPaymentMethod(e.target.value)
                      }
                    />

                    <Banknote size={25} />

                    <div>
                      <strong>Cash on Delivery</strong>
                      <span>Pay when your order arrives.</span>
                    </div>

                    {paymentMethod === "cash_on_delivery" && (
                      <CheckCircle
                        className="payment-check"
                        size={20}
                      />
                    )}
                  </label>

                  <label
                    className={`payment-option ${
                      paymentMethod === "telebirr_manual"
                        ? "selected"
                        : ""
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment"
                      value="telebirr_manual"
                      checked={paymentMethod === "telebirr_manual"}
                      onChange={(e) =>
                        setPaymentMethod(e.target.value)
                      }
                    />

                    <Smartphone size={25} />

                    <div>
                      <strong>Telebirr</strong>
                      <span>
                        Transfer and submit your transaction reference.
                      </span>
                    </div>

                    {paymentMethod === "telebirr_manual" && (
                      <CheckCircle
                        className="payment-check"
                        size={20}
                      />
                    )}
                  </label>

                  <label className="payment-option payment-disabled">
                    <input type="radio" name="payment" disabled />

                    <CreditCard size={25} />

                    <div>
                      <strong>CBE Birr</strong>
                      <span>Coming Soon</span>
                    </div>
                  </label>

                  <label className="payment-option payment-disabled">
                    <input type="radio" name="payment" disabled />

                    <Building2 size={25} />

                    <div>
                      <strong>Bank Transfer</strong>
                      <span>Coming Soon</span>
                    </div>
                  </label>
                </div>
              </section>

              {/* DELIVERY INSTRUCTIONS */}
              <section className="checkout-section">
                <div className="section-heading">
                  <span className="section-number">03</span>
                  <div>
                    <h2>Delivery instructions</h2>
                    <p>Anything our delivery person should know?</p>
                  </div>
                </div>

                <textarea
                  className="delivery-instructions"
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  placeholder="Optional delivery instructions..."
                  rows={4}
                />
              </section>
            </div>

            {/* ORDER SUMMARY */}
            <aside className="checkout-summary">
              <h2>Your Order</h2>

              <div className="summary-items">
                {cart.map((item, index) => (
                  <div
                    className="summary-item"
                    key={item.id || item.product_id || index}
                  >
                    <div className="summary-item-info">
                      <strong>
                        {item.name ||
                          item.product_name ||
                          "Custom Pizza"}
                      </strong>

                      {item.size && (
                        <span>
                          {item.size} · {item.crust}
                        </span>
                      )}

                      <span>Quantity: {getQuantity(item)}</span>
                    </div>

                    <strong>
                      ETB {getItemPrice(item).toLocaleString()}
                    </strong>
                  </div>
                ))}
              </div>

              <div className="summary-divider" />

              <div className="summary-row">
                <span>Subtotal</span>
                <strong>ETB {subtotal.toLocaleString()}</strong>
              </div>

              <div className="summary-row">
                <span>Delivery fee</span>
                <strong>ETB {DELIVERY_FEE}</strong>
              </div>

              <div className="summary-divider" />

              <div className="summary-total">
                <span>Total</span>
                <strong>ETB {total.toLocaleString()}</strong>
              </div>

              <div className="delivery-estimate">
                <Truck size={20} />
                <span>Delivery fee included in your total.</span>
              </div>

              {error && (
                <div className="checkout-error">
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="place-order-btn"
                disabled={submitting || !selectedAddress}
              >
                {submitting ? (
                  <>
                    <LoaderCircle size={20} className="loading-spinner" />
                    Placing Order...
                  </>
                ) : (
                  <>
                    <ShoppingBag size={20} />
                    Place Order
                  </>
                )}
              </button>

              <p className="checkout-terms">
                By placing your order, you agree to our
                ordering terms and conditions.
              </p>
            </aside>
          </div>
        </form>
      </main>
    </div>
  );
}

export default Checkout;
