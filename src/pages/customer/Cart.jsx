
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../../services/api";
import SEO from "../../components/SEO";
import "./Cart.css";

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

  if (!image) return "";

  if (image.startsWith("http")) return image;

  if (image.startsWith("/storage/")) {
    return `http://127.0.0.1:8000${image}`;
  }

  if (image.startsWith("storage/")) {
    return `http://127.0.0.1:8000/${image}`;
  }

  if (image.startsWith("/")) {
    return `http://127.0.0.1:8000${image}`;
  }

  return image;
};

function Cart() {
  const navigate = useNavigate();

  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState("");

  // Load cart from Laravel database
  const fetchCart = async () => {
    try {
      setError("");

      const response = await api.get("/cart");

      setCart(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      console.error("Cart loading error:", err);

      if (err.response?.status === 401) {
        navigate("/login", {
          state: { from: "/cart" },
        });
        return;
      }

      setError(
        err.response?.data?.message ||
        "Unable to load your cart. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCart();
  }, []);

  // Update quantity in database
  const updateQuantity = async (item, change) => {
    const currentQuantity = Number(item.quantity || 1);
    const newQuantity = currentQuantity + change;

    if (newQuantity < 1) return;

    try {
      setUpdatingId(item.id);
      setError("");

      const response = await api.put(`/cart/${item.id}`, {
        quantity: newQuantity,
      });

      const updatedItem = response.data.cart_item;

      setCart((previousCart) =>
        previousCart.map((cartItem) =>
          cartItem.id === item.id ? updatedItem : cartItem
        )
      );
    } catch (err) {
      console.error("Quantity update error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to update quantity."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // Remove item from database
  const removeItem = async (id) => {
    try {
      setUpdatingId(id);
      setError("");

      await api.delete(`/cart/${id}`);

      setCart((previousCart) =>
        previousCart.filter((item) => item.id !== id)
      );
    } catch (err) {
      console.error("Remove cart item error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to remove this item."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const subtotal = cart.reduce((total, item) => {
    return (
      total +
      getPrice(item) * Number(item.quantity || 1)
    );
  }, 0);

  const formatPrice = (price) =>
    `Rs. ${Number(price).toLocaleString("en-LK", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  const totalQuantity = cart.reduce(
    (total, item) => total + Number(item.quantity || 1),
    0
  );

  return (
    <div className="modern-cart-page">

      <SEO
        title="Shopping Cart"
        description="View your LUVINA shopping cart and review your selected handmade products and gifts."
        noIndex={true}
      />

      {/* Page Header */}
      <div className="modern-cart-header">
        <div>
          <span className="cart-eyebrow">
            LUVINA COLLECTION
          </span>

          <h1>
            Your Shopping Bag <span>♡</span>
          </h1>

          <p>
            Lovely gifts are waiting to make someone smile.
          </p>
        </div>

        <div className="cart-header-icon">🛍️</div>
      </div>

      <div className="modern-cart-container">

        {loading ? (
          <div className="modern-empty-cart">
            <div className="empty-cart-icon">🧸</div>
            <h2>Loading your shopping bag...</h2>
          </div>
        ) : cart.length === 0 ? (
          <div className="modern-empty-cart">
            <div className="empty-cart-icon">🧸</div>

            <h2>Your bag is waiting for love!</h2>

            <p>
              You haven't added any products or gifts yet.
              Explore our collection and find something special.
            </p>

            {error && (
              <div className="order-error">{error}</div>
            )}

            <Link to="/shop" className="modern-shop-btn">
              Explore Our Shop <span>→</span>
            </Link>
          </div>
        ) : (
          <div className="modern-cart-layout">

            {/* Cart Products */}
            <section className="modern-cart-products">

              <div className="cart-section-heading">
                <div>
                  <h2>Shopping Bag</h2>
                  <p>{totalQuantity} item(s) in your bag</p>
                </div>

                <Link to="/shop">
                  Continue Shopping
                </Link>
              </div>

              {error && (
                <div className="order-error">
                  {error}
                </div>
              )}

              {cart.map((item) => {
                const productName = getName(item);
                const productImage = getImage(item);
                const price = getPrice(item);
                const quantity = Number(item.quantity || 1);

                const product = getProduct(item);

                const category =
                  product.category?.name ||
                  product.category ||
                  "LUVINA Product";

                return (
                  <div
                    className="modern-cart-item"
                    key={item.id}
                  >

                    <div className="modern-cart-image">
                      {productImage ? (
                        <img
                          src={productImage}
                          alt={productName}
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                            e.currentTarget.nextSibling.style.display = "flex";
                          }}
                        />
                      ) : null}

                      <div
                        className="cart-image-fallback"
                        style={{
                          display: productImage ? "none" : "flex",
                        }}
                      >
                        🧸
                      </div>
                    </div>

                    <div className="modern-cart-info">

                      <span className="cart-category">
                        {category}
                      </span>

                      <h3>{productName}</h3>

                      <p className="cart-unit-price">
                        {formatPrice(price)}
                      </p>

                      {item.color && (
                        <p>Color: {item.color}</p>
                      )}

                      {item.size && (
                        <p>Size: {item.size}</p>
                      )}

                      <div className="modern-cart-actions">

                        <div className="modern-quantity">

                          <button
                            type="button"
                            disabled={
                              updatingId === item.id ||
                              quantity <= 1
                            }
                            onClick={() =>
                              updateQuantity(item, -1)
                            }
                            aria-label="Decrease quantity"
                          >
                            −
                          </button>

                          <span>{quantity}</span>

                          <button
                            type="button"
                            disabled={updatingId === item.id}
                            onClick={() =>
                              updateQuantity(item, 1)
                            }
                            aria-label="Increase quantity"
                          >
                            +
                          </button>

                        </div>

                        <button
                          type="button"
                          className="modern-remove-btn"
                          disabled={updatingId === item.id}
                          onClick={() => removeItem(item.id)}
                        >
                          <span>×</span> Remove
                        </button>

                      </div>
                    </div>

                    <div className="modern-item-total">
                      <span>Item Total</span>

                      <strong>
                        {formatPrice(price * quantity)}
                      </strong>
                    </div>

                  </div>
                );
              })}

              <div className="cart-bottom-link">
                <Link to="/shop">
                  ← Back to shopping
                </Link>
              </div>
            </section>

            {/* Order Summary */}
            <aside className="modern-cart-summary">

              <div className="summary-heading">
                <h2>Order Summary</h2>
                <span>♡</span>
              </div>

              <div className="modern-summary-row">
                <span>Products ({totalQuantity})</span>

                <strong>
                  {formatPrice(subtotal)}
                </strong>
              </div>

              <div className="modern-summary-row">
                <span>Delivery Fee</span>

                <strong className="delivery-text">
                  Confirmed later
                </strong>
              </div>

              <div className="modern-summary-divider" />

              <div className="modern-summary-total">
                <span>Estimated Total</span>

                <strong>
                  {formatPrice(subtotal)}
                </strong>
              </div>

              <p className="delivery-description">
                Delivery charges will be confirmed when your
                order is processed.
              </p>

              <button
                type="button"
                className="modern-checkout-btn"
                onClick={() => navigate("/checkout")}
              >
                Proceed to Checkout <span>→</span>
              </button>

              <div className="cart-benefits">

                <div>
                  <span>🎁</span>
                  <p>Special gifts made with love</p>
                </div>

                <div>
                  <span>♡</span>
                  <p>Thank you for supporting LUVINA</p>
                </div>

              </div>

            </aside>
          </div>
        )}

      </div>
    </div>
  );
}

export default Cart;
