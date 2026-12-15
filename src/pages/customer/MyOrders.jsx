
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { formatPrice } from "../../utils/orderUtils";
import api from "../../services/api";
import "./OrderPages.css";
import SEO from "../../components/SEO";

function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/orders");

      setOrders(response.data.orders || []);
    } catch (error) {
      console.error("Order loading failed:", error);
      setError(
        error.response?.data?.message ||
        "Unable to load your orders. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const getStatusClass = (status) => {
    const value = (status || "Pending").toLowerCase();

    if (value === "completed" || value === "delivered") {
      return "status-completed";
    }

    if (value === "cancelled") {
      return "status-cancelled";
    }

    if (value === "processing" || value === "shipped") {
      return "status-processing";
    }

    return "status-pending";
  };

  if (loading) {
    return (
      <div className="order-page">
        <div className="order-container">
          <p>Loading your orders...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="order-page">
      <SEO
  title="My Orders"
  description="View and track your LUVINA orders."
  noIndex={true}
/>
      <div className="order-container">

        <div className="order-heading">
          <span>YOUR LUVINA ACCOUNT</span>
          <h1>My Orders <span>♡</span></h1>
          <p>Keep track of all your lovely purchases.</p>
        </div>

        {error && (
          <div className="order-error">
            {error}
            <button onClick={fetchOrders}>Try Again</button>
          </div>
        )}

        {!error && orders.length === 0 ? (
          <div className="empty-cart">
            <div className="empty-cart-icon">📦</div>
            <h2>No Orders Yet</h2>
            <p>Your LUVINA shopping journey starts here..</p>

            <Link to="/shop" className="order-primary-btn">
              Start Shopping →
            </Link>
          </div>
        ) : (
          <div className="my-orders-list">

            {orders.map((order) => (
              <div className="order-card my-order-card" key={order.id}>

                <div className="my-order-header">
                  <div>
                    <span>ORDER NUMBER</span>
                    <h3>{order.order_number || order.id}</h3>
                  </div>

                  <span
                    className={`order-status ${getStatusClass(order.status)}`}
                  >
                    {order.status || "Pending"}
                  </span>
                </div>

                <div className="my-order-info">

                  <div>
                    <span>Order Date</span>
                    <strong>
                      {order.created_at
                        ? new Date(order.created_at).toLocaleDateString("en-LK")
                        : "Not available"}
                    </strong>
                  </div>

                  <div>
                    <span>Products</span>
                    <strong>{order.items?.length || 0} item(s)</strong>
                  </div>

                  <div>
                    <span>Total</span>
                    <strong>{formatPrice(order.total)}</strong>
                  </div>

                </div>

                <div className="my-order-products">
                  {(order.items || []).slice(0, 3).map((item, index) => (
                    <img
                      key={`${item.id}-${index}`}
                      src={
                        item.product_image ||
                        item.image ||
                        "/images/teddy-placeholder.jpg"
                      }
                      alt={item.product_name || item.name || "Product"}
                      title={item.product_name || item.name || "Product"}
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = "/images/teddy-placeholder.jpg";
                      }}
                    />
                  ))}

                  {order.items?.length > 3 && (
                    <span className="more-products">
                      +{order.items.length - 3}
                    </span>
                  )}
                </div>

                <div className="my-order-footer">

                  <span>
                    Payment: {order.payment_method || "Not available"}
                  </span>

                  <Link
                    to={`/order/${order.id}`}
                    className="order-view-btn"
                  >
                    View Details →
                  </Link>

                </div>

              </div>
            ))}

          </div>
        )}

      </div>
    </div>
  );
}

export default MyOrders;
