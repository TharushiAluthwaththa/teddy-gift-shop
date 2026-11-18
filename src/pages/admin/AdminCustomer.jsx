
import { useEffect, useState } from "react";
import api from "../../services/api";
import "./AdminCustomer.css";

function AdminCustomer() {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [viewLoading, setViewLoading] = useState(false);

  // Fetch customers
  const fetchCustomers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/admin/customers", {
        params: { page, search },
      });

      setCustomers(response.data.data);
      setLastPage(response.data.last_page);
      setTotal(response.data.total);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load customers."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, [page, search]);



  // View customer with order history-----------------------------------------

  const viewCustomer = async (id) => {
    try {
      setViewLoading(true);
      setSelectedCustomer(null);

      const response = await api.get(`/admin/customers/${id}`);

      setSelectedCustomer(response.data);
    } catch (err) {
      alert(
        err.response?.data?.message || "Unable to load customer."
      );
    } finally {
      setViewLoading(false);
    }
  };



/********************************************************* */

  // Delete customer
  const deleteCustomer = async (customer) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${customer.name}?`
    );

    if (!confirmed) return;

    try {
      await api.delete(`/admin/customers/${customer.id}`);

      alert("Customer deleted successfully.");

      setSelectedCustomer(null);

      if (customers.length === 1 && page > 1) {
        setPage(page - 1);
      } else {
        fetchCustomers();
      }
    } catch (err) {
      alert(
        err.response?.data?.message || "Unable to delete customer."
      );
    }
  };

const updateOrderStatus = async (orderId, newStatus) => {
  try {
    const response = await api.patch(
      `/admin/orders/${orderId}/status`,
      { status: newStatus }
    );

    // Update the selected customer's order in the UI
    setSelectedCustomer((previous) => ({
      ...previous,
      orders: previous.orders.map((order) =>
        order.id === orderId
          ? { ...order, status: response.data.order.status }
          : order
      ),
    }));

    alert("Order status updated successfully.");
  } catch (err) {
    alert(
      err.response?.data?.message || "Unable to update order status."
    );
  }
};


  // Format date-----------------------------------------------
  const formatDate = (date) => {
    if (!date) return "Never";

    return new Date(date).toLocaleString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Format money
  const formatMoney = (amount) => {
    return `Rs. ${Number(amount || 0).toLocaleString("en-LK", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };

  // Product image URL
  const getImageUrl = (image) => {
    if (!image) return "";

    if (image.startsWith("http://") || image.startsWith("https://")) {
      return image;
    }

    return `http://127.0.0.1:8000/${image.replace(/^\/+/, "")}`;
  };

  return (
    <div className="admin-customers">

      {/* Header */}
      <div className="customers-header">
        <div>
          <h1>Customers</h1>
          <p>Manage your TeddyLove customers</p>
        </div>

        <div className="customer-total">
          <span>Total Customers</span>
          <strong>{total}</strong>
        </div>
      </div>

      {/* Customers Table */}
      <div className="customers-card">

        <div className="customers-toolbar">
          <div>
            <h3>All Customers</h3>
            <p>Search and manage registered customers</p>
          </div>

          <input
            type="text"
            placeholder="Search name or email..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>

        {loading ? (
          <div className="customers-message">
            Loading customers...
          </div>
        ) : error ? (
          <div className="customers-error">
            {error}
            <button onClick={fetchCustomers}>Try Again</button>
          </div>
        ) : customers.length === 0 ? (
          <div className="customers-message">
            No customers found.
          </div>
        ) : (
          <>
            <div className="customers-table-wrapper">
              <table className="customers-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Customer</th>
                    <th>Email Address</th>
                    <th>Registered Date</th>
                    <th>Last Login</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {customers.map((customer) => (
                    <tr key={customer.id}>
                      <td>#{customer.id}</td>

                      <td>
                        <div className="customer-name">
                          <div className="customer-avatar">
                            {customer.name?.charAt(0).toUpperCase()}
                          </div>

                          <strong>{customer.name}</strong>
                        </div>
                      </td>

                      <td>{customer.email}</td>

                      <td>{formatDate(customer.created_at)}</td>

                      <td>{formatDate(customer.last_login_at)}</td>

                      <td>
                        <div className="customer-actions">
                          <button
                            className="view-btn"
                            onClick={() => viewCustomer(customer.id)}
                          >
                            View
                          </button>

                          <button
                            className="delete-btn"
                            onClick={() => deleteCustomer(customer)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="customers-pagination">
              <span>Total: {total} customers</span>

              <div>
                <button
                  disabled={page <= 1}
                  onClick={() => setPage(page - 1)}
                >
                  Previous
                </button>

                <span>
                  {page} / {lastPage}
                </span>

                <button
                  disabled={page >= lastPage}
                  onClick={() => setPage(page + 1)}
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Loading Modal */}
      {viewLoading && (
        <div className="customer-modal-overlay">
          <div className="customer-modal">
            Loading customer details...
          </div>
        </div>
      )}

      {/* Customer Details Modal */}
      {selectedCustomer && (
        <div
          className="customer-modal-overlay"
          onClick={() => setSelectedCustomer(null)}
        >
          <div
            className="customer-modal customer-modal-large"
            onClick={(e) => e.stopPropagation()}
          >

            {/* Modal Header */}
            <div className="customer-modal-header">
              <h2>Customer Details</h2>

              <button
                onClick={() => setSelectedCustomer(null)}
              >
                ×
              </button>
            </div>

            {/* Personal Details */}
            <div className="customer-personal-section">

              <div className="customer-detail-avatar">
                {selectedCustomer.customer?.name
                  ?.charAt(0)
                  .toUpperCase()}
              </div>

              <h3 className="customer-detail-name">
                {selectedCustomer.customer?.name}
              </h3>

              <div className="customer-detail-list">

                <p>
                  <strong>Customer ID:</strong>
                  #{selectedCustomer.customer?.id}
                </p>

                <p>
                  <strong>Full Name:</strong>
                  {selectedCustomer.customer?.name}
                </p>

                <p>
                  <strong>Email:</strong>
                  {selectedCustomer.customer?.email}
                </p>

                <p>
                  <strong>Registered:</strong>
                  {formatDate(
                    selectedCustomer.customer?.created_at
                  )}
                </p>

                <p>
                  <strong>Last Login:</strong>
                  {formatDate(
                    selectedCustomer.customer?.last_login_at
                  )}
                </p>

              </div>
            </div>

            {/* Order Summary */}
            <div className="customer-order-summary">

              <h3>Order Summary</h3>

              <div className="customer-summary-grid">

                <div className="customer-summary-card">
                  <span>Total Orders</span>

                  <strong>
                    {selectedCustomer.total_orders || 0}
                  </strong>
                </div>

                <div className="customer-summary-card">
                  <span>Total Spent</span>

                  <strong>
                    {formatMoney(selectedCustomer.total_spent)}
                  </strong>
                </div>

              </div>
            </div>

            {/* Order History */}
            <div className="customer-orders-section">

              <h3>Order History</h3>

              {!selectedCustomer.orders ||
              selectedCustomer.orders.length === 0 ? (
                <div className="no-customer-orders">
                  <div>🛍️</div>
                  <h4>No Orders Yet</h4>
                  <p>
                    This customer has not placed any orders yet.
                  </p>
                </div>
              ) : (
                <div className="customer-orders-list">

                  {selectedCustomer.orders.map((order) => (
                    <div
                      className="customer-order-card"
                      key={order.id}
                    >

                      {/* Order Header */}
                      <div className="customer-order-header">

                        <div>
                          <h4>{order.order_number}</h4>

                          <span>
                            {formatDate(order.created_at)}
                          </span>
                        </div>

                       

<div className="customer-order-status-control">
  <span
    className={`customer-order-status ${String(
      order.status || "pending"
    )
      .toLowerCase()
      .replace(/\s+/g, "-")}`}
  >
    {order.status}
  </span>

  <select
    value={order.status}
    onChange={(e) =>
      updateOrderStatus(order.id, e.target.value)
    }
    className="order-status-select"
  >
    <option value="Pending">Pending</option>
    <option value="Processing">Processing</option>
    <option value="Shipped">Shipped</option>
    <option value="Delivered">Delivered</option>
  </select>
</div>



                      </div>

                      {/* Order Items */}
                      <div className="customer-order-items">

                        {order.items?.map((item) => (
                          <div
                            className="customer-order-item"
                            key={item.id}
                          >

                            {item.product_image ? (
                              <img
                                src={getImageUrl(item.product_image)}
                                alt={item.product_name}
                                className="customer-order-product-image"
                                onError={(e) => {
                                  e.currentTarget.style.display = "none";
                                }}
                              />
                            ) : (
                              <div className="customer-order-image-placeholder">
                                🧸
                              </div>
                            )}

                            <div className="customer-order-product-info">

                              <strong>{item.product_name}</strong>

                              <span>
                                Quantity: {item.quantity}
                              </span>

                              {item.color && (
                                <span>
                                  Color: {item.color}
                                </span>
                              )}

                              {item.size && (
                                <span>
                                  Size: {item.size}
                                </span>
                              )}

                              <span>
                                Unit Price: {formatMoney(item.unit_price)}
                              </span>

                            </div>

                            <strong className="customer-order-line-total">
                              {formatMoney(item.line_total)}
                            </strong>

                          </div>
                        ))}

                      </div>

                      {/* Delivery Details */}
                      <div className="customer-order-delivery">

                        <h5>Delivery Information</h5>

                        <p>
                          <strong>Name:</strong> {order.customer_name}
                        </p>

                        <p>
                          <strong>Phone:</strong> {order.phone}
                        </p>

                        <p>
                          <strong>Address:</strong> {order.address}
                        </p>

                        <p>
                          <strong>City:</strong> {order.city}
                        </p>

                        {order.postal_code && (
                          <p>
                            <strong>Postal Code:</strong> {order.postal_code}
                          </p>
                        )}

                        <p>
                          <strong>Payment Method:</strong> {order.payment_method}
                        </p>

                        {order.notes && (
                          <p>
                            <strong>Notes:</strong> {order.notes}
                          </p>
                        )}

                      </div>

                      {/* Order Price Summary */}
                      <div className="customer-order-price-summary">

                        <div>
                          <span>Subtotal</span>
                          <strong>{formatMoney(order.subtotal)}</strong>
                        </div>

                        <div>
                          <span>Delivery Fee</span>
                          <strong>{formatMoney(order.delivery_fee)}</strong>
                        </div>

                        <div className="customer-order-grand-total">
                          <span>Total Amount</span>
                          <strong>{formatMoney(order.total)}</strong>
                        </div>

                      </div>

                    </div>
                  ))}

                </div>
              )}

            </div>

            {/* Modal Actions */}
            <div className="customer-modal-actions">

              <button
                className="delete-btn"
                onClick={() =>
                  deleteCustomer(selectedCustomer.customer)
                }
              >
                Delete Customer
              </button>

              <button
                className="close-btn"
                onClick={() => setSelectedCustomer(null)}
              >
                Close
              </button>

            </div>

          </div>
        </div>
      )}

    </div>
  );
}

export default AdminCustomer;
