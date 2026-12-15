
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../../services/api";
import SEO from "../../components/SEO";
import "./OrderPages.css";

const formatPrice = (price) => {
  return `Rs. ${Number(price || 0).toLocaleString("en-LK", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

const getProduct = (item) => item.product || {};

const getName = (item) => {
  const product = getProduct(item);

  return (
    product.name ||
    product.product_name ||
    product.title ||
    "LUVINA Product"
  );
};

const getPrice = (item) => {
  const product = getProduct(item);

  return Number(
    product.price ??
    product.selling_price ??
    0
  );
};

const getImage = (item) => {
  const product = getProduct(item);

  const image =
    product.image ||
    product.image_url ||
    product.image_path ||
    product.product_image;

  if (!image) return "/images/no-image.png";

  if (image.startsWith("http")) return image;

  if (image.startsWith("/storage/")) {
    return image;
  }

  if (image.startsWith("storage/")) {
    return `/${image}`;
  }

  if (image.startsWith("/")) {
    return image;
  }

  return `/storage/${image}`;
};

function Checkout() {
  const navigate = useNavigate();

  const [cart, setCart] = useState([]);
  const [cartLoading, setCartLoading] = useState(true);

  // Admin WhatsApp Number
  const [adminWhatsapp, setAdminWhatsapp] = useState("+94769724794");

  const [form, setForm] = useState({
    customer_name: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    postal_code: "",
    payment_method: "Cash on Delivery",
    notes: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Load WhatsApp number from Admin Settings
  useEffect(() => {
    const fetchStoreSettings = async () => {
      try {
        const response = await api.get("/store-settings");

        const savedNumber =
          response.data.teddy_gift_whatsapp;

        if (savedNumber) {
          setAdminWhatsapp(savedNumber);
        }
      } catch (error) {
        console.error("WhatsApp settings error:", error);
      }
    };

    fetchStoreSettings();
  }, []);

  // Load cart from database
  useEffect(() => {
    const fetchCart = async () => {
      try {
        const response = await api.get("/cart");

        setCart(
          Array.isArray(response.data)
            ? response.data
            : []
        );
      } catch (err) {
        console.error("Checkout cart error:", err);

        if (err.response?.status === 401) {
          navigate("/login", {
            state: { from: "/checkout" },
          });
          return;
        }

        setError(
          err.response?.data?.message ||
          "Unable to load your cart."
        );
      } finally {
        setCartLoading(false);
      }
    };

    fetchCart();
  }, [navigate]);

  // Calculate subtotal
  const subtotal = cart.reduce((total, item) => {
    return (
      total +
      getPrice(item) * Number(item.quantity || 1)
    );
  }, 0);

  // Handle form inputs
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Place order in Laravel database
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (cart.length === 0) {
      setError("Your cart is empty. Please add products first.");
      return;
    }

    // Check Admin WhatsApp number
    const whatsappNumber = adminWhatsapp.replace(/\D/g, "");

    if (!whatsappNumber) {
      setError("Admin WhatsApp number is not configured.");
      return;
    }

    setLoading(true);
    setError("");

    // Open a new tab immediately to avoid popup blocking
    const whatsappWindow = window.open("about:blank", "_blank");

    try {
      // Save order in Laravel database first
      const response = await api.post("/orders", form);

      const newOrder = response.data.order;

      if (!newOrder) {
        throw new Error("Order response was not received.");
      }

      // Use saved order items
      const orderItems = Array.isArray(newOrder.items)
        ? newOrder.items
        : [];

      const productDetails = orderItems.map((item, index) => {
        const name =
          item.product_name ||
          item.product?.name ||
          "Product";

        const quantity = Number(item.quantity || 1);
        const price = Number(item.unit_price || 0);

        return (
          `${index + 1}. ${name}\n` +
          `   Quantity: ${quantity}\n` +
          `   Price: ${formatPrice(price)}\n` +
          `   Color: ${item.color || "N/A"}\n` +
          `   Size: ${item.size || "N/A"}\n` +
          `   Subtotal: ${formatPrice(item.line_total ?? price * quantity)}`
        );
      }).join("\n\n");

      // Prepare WhatsApp message
      const message = `
🧸 *NEW LUVINA ORDER*

━━━━━━━━━━━━━━━━━━

📦 *Order Details*
Order Number: ${newOrder.order_number || newOrder.id}
Order Status: ${newOrder.status || "Pending"}

👤 *Customer Details*
Name: ${newOrder.customer_name || form.customer_name}
Phone: ${newOrder.phone || form.phone}
Email: ${newOrder.email || form.email}

📍 *Delivery Address*
${newOrder.address || form.address}
City: ${newOrder.city || form.city}
Postal Code: ${newOrder.postal_code || form.postal_code || "N/A"}

🛍️ *Ordered Products*

${productDetails || "Product details unavailable"}

━━━━━━━━━━━━━━━━━━

💰 *Payment Details*
Payment Method: ${newOrder.payment_method || form.payment_method}
Subtotal: ${formatPrice(newOrder.subtotal ?? subtotal)}
Delivery Fee: ${formatPrice(newOrder.delivery_fee ?? 0)}
*Total: ${formatPrice(newOrder.total ?? subtotal)}*

📝 Notes: ${newOrder.notes || form.notes || "No special notes"}

━━━━━━━━━━━━━━━━━━

Thank you for choosing LUVINA! ♡
      `.trim();

      // Use Admin WhatsApp number from database
      const whatsappURL =
        `https://api.whatsapp.com/send?phone=${whatsappNumber}&text=${encodeURIComponent(message)}`;

      // Open WhatsApp after successful database save
      if (whatsappWindow && !whatsappWindow.closed) {
        whatsappWindow.location.href = whatsappURL;
      } else {
        window.open(whatsappURL, "_blank");
      }

      // Navigate to order success page
      navigate("/order-success", {
        state: {
          order: newOrder,
        },
      });

    } catch (err) {
      console.error("Order Error:", err);

      // Close unused WhatsApp tab if order failed
      if (whatsappWindow && !whatsappWindow.closed) {
        whatsappWindow.close();
      }

      if (err.response?.status === 401) {
        navigate("/login", {
          state: { from: "/checkout" },
        });
        return;
      }

      const responseData = err.response?.data;

      if (responseData?.errors) {
        const firstError = Object.values(responseData.errors)[0];

        setError(
          Array.isArray(firstError)
            ? firstError[0]
            : "Please check your delivery information."
        );
      } else {
        setError(
          responseData?.message ||
          err.message ||
          "Unable to place your order. Please try again."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  // Loading screen
  if (cartLoading) {
    return (
      <>
        <SEO
          title="Checkout"
          description="Complete your LUVINA order securely."
          noIndex={true}
        />

        <div className="order-page">
          <div className="empty-cart">
            <h2>Loading your order...</h2>
          </div>
        </div>
      </>
    );
  }

  // Empty cart
  if (cart.length === 0) {
    return (
      <>
        <SEO
          title="Checkout"
          description="Complete your LUVINA order securely."
          noIndex={true}
        />

        <div className="order-page">
          <div className="empty-cart">
            <h2>Your cart is empty</h2>

            {error && (
              <div className="order-error">
                {error}
              </div>
            )}

            <Link
              to="/shop"
              className="order-primary-btn"
            >
              Go to Shop
            </Link>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <SEO
        title="Checkout"
        description="Complete your LUVINA order with your delivery details and preferred payment method."
        noIndex={true}
      />

      <div className="order-page">
        <div className="order-container">

          <div className="order-heading">
            <span>ALMOST YOURS</span>

            <h1>
              Checkout <span>♡</span>
            </h1>

            <p>
              Complete your details to place your LUVINA order.
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="checkout-layout">

              {/* Delivery Information */}
              <section className="order-card checkout-form-card">

                <h2>Delivery Information</h2>

                <p className="form-description">
                  Please provide your correct contact and delivery details.
                </p>

                <div className="form-grid">

                  <div className="form-field">
                    <label>Full Name *</label>

                    <input
                      type="text"
                      name="customer_name"
                      value={form.customer_name}
                      onChange={handleChange}
                      placeholder="Enter your full name"
                      required
                    />
                  </div>

                  <div className="form-field">
                    <label>Email Address *</label>

                    <input
                      type="email"
                      name="email"
                      value={form.email}
                      onChange={handleChange}
                      placeholder="Enter your email"
                      required
                    />
                  </div>

                  <div className="form-field">
                    <label>Phone Number *</label>

                    <input
                      type="tel"
                      name="phone"
                      value={form.phone}
                      onChange={handleChange}
                      placeholder="07XXXXXXXX"
                      pattern="[0-9+\-\s]{9,15}"
                      required
                    />
                  </div>

                  <div className="form-field">
                    <label>City *</label>

                    <input
                      type="text"
                      name="city"
                      value={form.city}
                      onChange={handleChange}
                      placeholder="Enter your city"
                      required
                    />
                  </div>

                  <div className="form-field full-field">
                    <label>Delivery Address *</label>

                    <textarea
                      name="address"
                      value={form.address}
                      onChange={handleChange}
                      placeholder="House number, street, town..."
                      rows="3"
                      required
                    />
                  </div>

                  <div className="form-field">
                    <label>Postal Code</label>

                    <input
                      type="text"
                      name="postal_code"
                      value={form.postal_code}
                      onChange={handleChange}
                      placeholder="Postal code"
                    />
                  </div>

                  <div className="form-field">
                    <label>Payment Method *</label>

                    <select
                      name="payment_method"
                      value={form.payment_method}
                      onChange={handleChange}
                      required
                    >
                      <option value="Cash on Delivery">
                        Cash on Delivery
                      </option>

                      <option value="Bank Transfer">
                        Bank Transfer
                      </option>
                    </select>
                  </div>

                  <div className="form-field full-field">
                    <label>Order Notes (Optional)</label>

                    <textarea
                      name="notes"
                      value={form.notes}
                      onChange={handleChange}
                      placeholder="Any special delivery instructions..."
                      rows="3"
                    />
                  </div>

                </div>

                {error && (
                  <div className="order-error">
                    {error}
                  </div>
                )}

              </section>

              {/* Order Summary */}
              <aside className="order-card cart-summary">

                <h2>Your Order</h2>

                {cart.map((item) => {
                  const name = getName(item);
                  const price = getPrice(item);
                  const quantity = Number(item.quantity || 1);

                  return (
                    <div
                      className="checkout-product"
                      key={item.id}
                    >
                      <img
                        src={getImage(item)}
                        alt={name}
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = "/images/no-image.png";
                        }}
                      />

                      <div>
                        <strong>{name}</strong>

                        <p>Qty: {quantity}</p>

                        {item.color && (
                          <p>Color: {item.color}</p>
                        )}

                        {item.size && (
                          <p>Size: {item.size}</p>
                        )}

                        <span>
                          {formatPrice(price * quantity)}
                        </span>
                      </div>
                    </div>
                  );
                })}

                <div className="summary-line">
                  <span>Subtotal</span>

                  <strong>
                    {formatPrice(subtotal)}
                  </strong>
                </div>

                <div className="summary-line">
                  <span>Delivery</span>

                  <strong>Confirmed later</strong>
                </div>

                <div className="summary-total">
                  <span>Total</span>

                  <strong>
                    {formatPrice(subtotal)}
                  </strong>
                </div>

                <button
                  type="submit"
                  className="order-primary-btn full-btn"
                  disabled={loading}
                >
                  {loading
                    ? "Placing Order..."
                    : "Place My Order ♡"}
                </button>

                <Link
                  to="/cart"
                  className="continue-link"
                >
                  ← Back to Cart
                </Link>

              </aside>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}

export default Checkout;
