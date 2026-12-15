
import { Link, useLocation } from "react-router-dom";
import { getOrders, formatPrice } from "../../utils/orderUtils";
import SEO from "../../components/SEO";
import "./OrderPages.css";

function OrderSuccess() {
  const location = useLocation();

  const orderFromState = location.state?.order;

  const order =
    orderFromState ||
    getOrders()[0];

  if (!order) {
    return (
      <>
        <SEO
          title="Order Confirmation"
          description="Your LUVINA order confirmation."
          noIndex={true}
        />

        <div className="order-page">
          <div className="empty-cart">
            <h2>No order information found.</h2>
            <Link to="/shop" className="order-primary-btn">
              Continue Shopping
            </Link>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <SEO
        title="Order Successful"
        description="Thank you for shopping with LUVINA. Your order has been placed successfully."
        noIndex={true}
      />

      <div className="order-page">
        <div className="success-card">
          <div className="success-icon">✓</div>

          <span className="success-label">LUVINA ORDER</span>

          <h1>Thank You for Your Order!</h1>

          <p>
            Your order has been placed successfully.
            We are excited to prepare your lovely order!
          </p>

          <div className="success-order-number">
            <span>Order Number</span>
            <strong>{order.order_number || order.id}</strong>
          </div>

          <div className="success-order-total">
            <span>Order Total</span>
            <strong>{formatPrice(order.total)}</strong>
          </div>

          <div className="success-actions">
            <Link
              to={`/order/${order.id}`}
              className="order-primary-btn"
            >
              View Order Details
            </Link>

            <Link to="/shop" className="order-secondary-btn">
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}

export default OrderSuccess;
