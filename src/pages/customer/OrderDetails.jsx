
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { formatPrice } from "../../utils/orderUtils";
import api from "../../services/api";
import SEO from "../../components/SEO";
import "./OrderPages.css";

function OrderDetails() {
  const { id } = useParams();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchOrder();
  }, [id]);

  const fetchOrder = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(`/orders/${id}`);

      setOrder(response.data.order || response.data);
    } catch (error) {
      console.error("Order details loading failed:", error);

      setError(
        error.response?.data?.message ||
        "Unable to load order details."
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
      <>
        <SEO
          title="Order Details"
          description="View your LUVINA order information."
          noIndex={true}
        />

        <div className="order-page">
          <div className="order-container">
            <p>Loading order details...</p>
          </div>
        </div>
      </>
    );
  }

  if (error || !order) {
    return (
      <>
        <SEO
          title="Order Details"
          description="View your LUVINA order information."
          noIndex={true}
        />

        <div className="order-page">
          <div className="empty-cart">
            <h2>Order Not Found</h2>
            <p>{error || "We couldn't find this order."}</p>

            <Link to="/my-orders" className="order-primary-btn">
              Back to My Orders
            </Link>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <SEO
        title={`Order ${order.order_number || order.id}`}
        description="View your LUVINA order status, ordered products, delivery information and payment summary."
        noIndex={true}
      />

      <div className="order-page">
        <div className="order-container">

          <div className="order-heading">
            <span>LUVINA ORDER INFORMATION</span>
            <h1>Order Details <span>♡</span></h1>
            <p>Here are the details of your order.</p>
          </div>

          <div className="order-details-layout">

            <div className="order-details-main">

              {/* Order Information */}
              <section className="order-card details-section">

                <div className="details-section-heading">
                  <h2>Order Information</h2>

                  <span
                    className={`order-status ${getStatusClass(order.status)}`}
                  >
                    {order.status || "Pending"}
                  </span>
                </div>

                <div className="details-info-grid">

                  <div>
                    <span>Order Number</span>
                    <strong>{order.order_number || order.id}</strong>
                  </div>

                  <div>
                    <span>Order Date</span>
                    <strong>
                      {order.created_at
                        ? new Date(order.created_at).toLocaleString("en-LK")
                        : "Not available"}
                    </strong>
                  </div>

                  <div>
                    <span>Payment Method</span>
                    <strong>{order.payment_method || "Not available"}</strong>
                  </div>

                  <div>
                    <span>Order Status</span>
                    <strong>{order.status || "Pending"}</strong>
                  </div>

                </div>
              </section>

              {/* Ordered Products */}
              <section className="order-card details-section">
                <h2>Ordered Products</h2>

                {(order.items || []).map((item, index) => {
                  const name = item.product_name || item.name;
                  const image =
                    item.product_image ||
                    item.image ||
                    "/images/no-image.png";

                  const price = Number(
                    item.unit_price ?? item.price ?? 0
                  );

                  const quantity = Number(item.quantity || 1);

                  const lineTotal = Number(
                    item.line_total ?? price * quantity
                  );

                  return (
                    <div
                      className="details-product"
                      key={`${item.id}-${index}`}
                    >
                      <img
                        src={image}
                        alt={name || "LUVINA Product"}
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = "/images/no-image.png";
                        }}
                      />

                      <div className="details-product-info">
                        <h3>{name}</h3>

                        {item.color && <p>Color: {item.color}</p>}

                        {item.size && <p>Size: {item.size}</p>}

                        <p>Quantity: {quantity}</p>
                      </div>

                      <strong>{formatPrice(lineTotal)}</strong>
                    </div>
                  );
                })}
              </section>

              {/* Delivery Information */}
              <section className="order-card details-section">
                <h2>Delivery Information</h2>

                <div className="delivery-customer-info">

                  <p>
                    <strong>Name:</strong> {order.customer_name || "Not available"}
                  </p>

                  <p>
                    <strong>Email:</strong> {order.email || "Not available"}
                  </p>

                  <p>
                    <strong>Phone:</strong> {order.phone || "Not available"}
                  </p>

                  <p>
                    <strong>Address:</strong> {order.address || "Not available"}
                  </p>

                  <p>
                    <strong>City:</strong> {order.city || "Not available"}
                  </p>

                  {order.postal_code && (
                    <p>
                      <strong>Postal Code:</strong> {order.postal_code}
                    </p>
                  )}

                  {order.notes && (
                    <p>
                      <strong>Order Notes:</strong> {order.notes}
                    </p>
                  )}

                </div>
              </section>

            </div>

            {/* Payment Summary */}
            <aside className="order-card cart-summary details-summary">

              <h2>Payment Summary</h2>

              <div className="summary-line">
                <span>Subtotal</span>
                <strong>{formatPrice(order.subtotal)}</strong>
              </div>

              <div className="summary-line">
                <span>Delivery Fee</span>
                <strong>
                  {Number(order.delivery_fee) > 0
                    ? formatPrice(order.delivery_fee)
                    : "Confirmed later"}
                </strong>
              </div>

              <div className="summary-total">
                <span>Total</span>
                <strong>{formatPrice(order.total)}</strong>
              </div>

              <Link
                to="/my-orders"
                className="order-primary-btn full-btn"
              >
                Back to My Orders
              </Link>

            </aside>

          </div>
        </div>
      </div>
    </>
  );
}

export default OrderDetails;
