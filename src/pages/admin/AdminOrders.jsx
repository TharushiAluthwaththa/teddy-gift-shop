
import React, { useEffect, useState } from "react";
import api from "../../services/api";
import "./AdminOrders.css";

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [type, setType] = useState("all");
  const [status, setStatus] = useState("all");

  const [selectedOrder, setSelectedOrder] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  const [pagination, setPagination] = useState({
    current_page: 1,
    last_page: 1,
    total: 0,
  });

  const fetchOrders = async (page = 1) => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/admin/orders", {
        params: {
          search,
          type,
          status,
          page,
        },
      });

      setOrders(response.data.data || []);
      setPagination(response.data.pagination || {
        current_page: 1,
        last_page: 1,
        total: 0,
      });
    } catch (err) {
      console.error("Orders loading error:", err);
      setError(
        err.response?.data?.message ||
        "Unable to load orders. Please check your login and API."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders(1);
  }, [search, type, status]);

  const updateStatus = async (order, newStatus) => {
    try {
      setUpdatingId(`${order.type}-${order.id}`);

      await api.patch(
        `/admin/orders/${order.type}/${order.id}/status`,
        { status: newStatus }
      );

      alert("Order status updated successfully!");

      setSelectedOrder(null);
      fetchOrders(pagination.current_page);
    } catch (err) {
      console.error("Status update error:", err);
      alert(
        err.response?.data?.message ||
        "Failed to update order status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleDateString("en-LK", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const getStatusClass = (value) => {
    return String(value || "Pending")
      .toLowerCase()
      .replace(/\s+/g, "-");
  };

  return (
    <div className="admin-orders-page">

      <div className="orders-header">
        <div>
          <h1>Orders Management</h1>
          <p>Manage all customer orders and customization requests.</p>
        </div>

        <button
          className="refresh-btn"
          onClick={() => fetchOrders(pagination.current_page)}
        >
          ↻ Refresh
        </button>
      </div>

      <div className="orders-stats">
        <div className="order-stat-card">
          <span>Total Orders</span>
          <h2>{pagination.total}</h2>
        </div>

        <div className="order-stat-card">
          <span>Orders on This Page</span>
          <h2>{orders.length}</h2>
        </div>

        <div className="order-stat-card">
          <span>Pending</span>
          <h2>
            {orders.filter(
              (order) => order.status?.toLowerCase() === "pending"
            ).length}
          </h2>
        </div>

        <div className="order-stat-card">
          <span>Processing</span>
          <h2>
            {orders.filter(
              (order) => order.status?.toLowerCase() === "processing"
            ).length}
          </h2>
        </div>
      </div>

      <div className="orders-filters">

        <input
          type="text"
          placeholder="Search order number, customer, email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          value={type}
          onChange={(e) => setType(e.target.value)}
        >
          <option value="all">All Order Types</option>
          <option value="shop">Shop Orders</option>
          <option value="teddy_gift">Teddy & Gifts Customization</option>
          <option value="graduation">Graduation Customization</option>
        </select>

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="all">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="Confirmed">Confirmed</option>
          <option value="Processing">Processing</option>
          <option value="Ready">Ready</option>
          <option value="Shipped">Shipped</option>
          <option value="Delivered">Delivered</option>
          <option value="Cancelled">Cancelled</option>
        </select>

      </div>

      {error && (
        <div className="orders-error">
          {error}
        </div>
      )}

      <div className="orders-table-wrapper">

        <table className="admin-orders-table">
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Order Type</th>
              <th>Customer</th>
              <th>Phone</th>
              <th>Date</th>
              <th>Total</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="8" className="orders-message">
                  Loading orders...
                </td>
              </tr>
            ) : orders.length === 0 ? (
              <tr>
                <td colSpan="8" className="orders-message">
                  No orders found.
                </td>
              </tr>
            ) : (
              orders.map((order) => (
                <tr key={`${order.type}-${order.id}`}>
                  <td>
                    <strong>{order.order_number}</strong>
                  </td>

                  <td>{order.order_type}</td>

                  <td>{order.customer_name}</td>

                  <td>{order.phone || "-"}</td>

                  <td>{formatDate(order.created_at)}</td>

                  <td>
                    {order.type === "shop"
                      ? `Rs. ${Number(order.total || 0).toLocaleString()}`
                      : "Price Pending"}
                  </td>

                  <td>
                    <span className={`order-status ${getStatusClass(order.status)}`}>
                      {order.status || "Pending"}
                    </span>
                  </td>

                  <td>
                    <button
                      className="view-order-btn"
                      onClick={() => setSelectedOrder(order)}
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>

      </div>

      <div className="orders-pagination">
        <button
          disabled={pagination.current_page <= 1 || loading}
          onClick={() => fetchOrders(pagination.current_page - 1)}
        >
          Previous
        </button>

        <span>
          Page {pagination.current_page} of {pagination.last_page}
        </span>

        <button
          disabled={
            pagination.current_page >= pagination.last_page || loading
          }
          onClick={() => fetchOrders(pagination.current_page + 1)}
        >
          Next
        </button>
      </div>

      {selectedOrder && (
        <div
          className="order-modal-overlay"
          onClick={() => setSelectedOrder(null)}
        >
          <div
            className="order-details-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="order-modal-header">
              <div>
                <h2>Order Details</h2>
                <p>{selectedOrder.order_number}</p>
              </div>

              <button
                className="close-modal-btn"
                onClick={() => setSelectedOrder(null)}
              >
                ×
              </button>
            </div>

            <div className="order-details-content">
              <p><strong>Type:</strong> {selectedOrder.order_type}</p>
              <p><strong>Customer:</strong> {selectedOrder.customer_name}</p>
              <p><strong>Email:</strong> {selectedOrder.email || "-"}</p>
              <p><strong>Phone:</strong> {selectedOrder.phone || "-"}</p>
              <p><strong>Date:</strong> {formatDate(selectedOrder.created_at)}</p>

              {selectedOrder.type === "shop" && (
                <>
                  <p><strong>Address:</strong> {selectedOrder.address || "-"}</p>
                  <p><strong>City:</strong> {selectedOrder.city || "-"}</p>
                  <p><strong>Payment:</strong> {selectedOrder.payment_method || "-"}</p>
                  <p><strong>Subtotal:</strong> Rs. {selectedOrder.subtotal}</p>
                  <p><strong>Delivery:</strong> Rs. {selectedOrder.delivery_fee}</p>
                  <p><strong>Total:</strong> Rs. {selectedOrder.total}</p>

                  <h3>Products</h3>

                  {selectedOrder.items?.length ? (
                    selectedOrder.items.map((item, index) => (
                      <div key={item.id || index} className="order-item">
                        <span>{item.product_name || item.name || "Product"}</span>
                        <span>Qty: {item.quantity}</span>
                      </div>
                    ))
                  ) : (
                    <p>No product details available.</p>
                  )}
                </>
              )}

              {selectedOrder.type === "teddy_gift" && (
                <>
                  <p><strong>Gift Type:</strong> {selectedOrder.gift_type || "-"}</p>
                  <p><strong>Teddy Type:</strong> {selectedOrder.teddy_type || "-"}</p>
                  <p><strong>Color:</strong> {selectedOrder.color || "-"}</p>
                  <p><strong>Size:</strong> {selectedOrder.size || "-"}</p>
                  <p><strong>Teddy Name:</strong> {selectedOrder.teddy_name || "-"}</p>
                  <p><strong>Gift Details:</strong> {selectedOrder.gift_details || "-"}</p>
                </>
              )}

              {selectedOrder.type === "graduation" && (
                <>
                  <p><strong>Teddy Type:</strong> {selectedOrder.teddy_type || "-"}</p>
                  <p><strong>Color:</strong> {selectedOrder.color || "-"}</p>
                  <p><strong>Size:</strong> {selectedOrder.size || "-"}</p>
                  <p><strong>Teddy Name:</strong> {selectedOrder.teddy_name || "-"}</p>
                  <p><strong>University:</strong> {selectedOrder.university || "-"}</p>
                  <p><strong>Garland Color:</strong> {selectedOrder.garland_color || "-"}</p>
                  <p><strong>Scroll / Book:</strong> {selectedOrder.scroll_or_book || "-"}</p>
                </>
              )}

              <p><strong>Message:</strong> {selectedOrder.message || "-"}</p>
              <p><strong>Requirements:</strong> {selectedOrder.requirements || "-"}</p>
              <p><strong>Notes:</strong> {selectedOrder.notes || "-"}</p>

              <div className="order-status-update">
                <label>Update Order Status</label>

                <select
                  value={selectedOrder.status || "Pending"}
                  disabled={updatingId === `${selectedOrder.type}-${selectedOrder.id}`}
                  onChange={(e) =>
                    updateStatus(selectedOrder, e.target.value)
                  }
                >
                  <option value="Pending">Pending</option>
                  <option value="Confirmed">Confirmed</option>
                  <option value="Processing">Processing</option>
                  <option value="Ready">Ready</option>
                  <option value="Shipped">Shipped</option>
                  <option value="Delivered">Delivered</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default AdminOrders;
