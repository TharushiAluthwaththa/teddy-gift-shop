
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  Package,
  ShoppingBag,
  Users,
  DollarSign,
  TrendingUp,
  Clock,
  CheckCircle,
  Truck,
  Mail,
  ArrowRight,
  RefreshCw,
} from "lucide-react";

import api from "../../services/api";
import "./AdminDashboard.css";

const initialStats = [
  {
    title: "Total Revenue",
    key: "total_revenue",
    icon: DollarSign,
    color: "pink",
  },
  {
    title: "Total Orders",
    key: "total_orders",
    icon: ShoppingBag,
    color: "purple",
  },
  {
    title: "Total Products",
    key: "total_products",
    icon: Package,
    color: "orange",
  },
  {
    title: "Total Customers",
    key: "total_customers",
    icon: Users,
    color: "green",
  },
];

function AdminDashboard() {
  const [stats, setStats] = useState({
    total_revenue: 0,
    total_orders: 0,
    total_products: 0,
    total_customers: 0,
  });

  const [orderSummary, setOrderSummary] = useState({
    pending: 0,
    processing: 0,
    delivered: 0,
  });

  const [sales, setSales] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/admin/dashboard");
      const data = response.data;

      if (data.success) {
        setStats(data.stats || {});
        setOrderSummary(data.order_summary || {});
        setSales(data.weekly_sales || []);
        setOrders(data.recent_orders || []);
      }
    } catch (err) {
      console.error("Dashboard loading error:", err);

      setError(
        err.response?.data?.message ||
          "Dashboard data loading failed."
      );
    } finally {
      setLoading(false);
    }
  };

  const formatMoney = (amount) => {
    return `Rs. ${Number(amount || 0).toLocaleString("en-LK", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };

  const getStatusIcon = (status) => {
    const value = String(status || "").toLowerCase();

    if (value === "delivered") {
      return <CheckCircle size={14} />;
    }

    if (value === "shipped") {
      return <Truck size={14} />;
    }

    if (value === "processing" || value === "ready") {
      return <Package size={14} />;
    }

    return <Clock size={14} />;
  };

  const maxSales = Math.max(
    1,
    ...sales.map((item) => Number(item.amount || 0))
  );

  if (loading) {
    return (
      <div className="admin-dashboard dashboard-loading">
        Loading Dashboard...
      </div>
    );
  }

  if (error) {
    return (
      <div className="admin-dashboard dashboard-error">
        <p>{error}</p>

        <button onClick={fetchDashboard}>
          <RefreshCw size={16} />
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="admin-dashboard">

      {/* Dashboard Heading */}

      <div className="dashboard-heading">
        <div>
          <h1>Dashboard Overview</h1>
          <p>
            Here is what's happening in your LUVINA store today.
          </p>
        </div>

        <div className="dashboard-heading-actions">
          <span className="dashboard-date">
            🎀 LUVINA
          </span>

          <button
            className="dashboard-refresh"
            onClick={fetchDashboard}
          >
            <RefreshCw size={15} />
            Refresh
          </button>
        </div>
      </div>

      {/* Customer Messages Shortcut */}

      <section className="dashboard-contact-shortcut">

        <div className="dashboard-contact-icon">
          <Mail size={25} />
        </div>

        <div className="dashboard-contact-info">
          <span className="dashboard-contact-label">
            CUSTOMER SUPPORT
          </span>

          <h3>Customer Messages</h3>

          <p>
            View and manage messages sent through your LUVINA
            Contact page.
          </p>
        </div>

        <Link
          to="/admin/contact-messages"
          className="dashboard-contact-link"
        >
          View Messages
          <ArrowRight size={17} />
        </Link>

      </section>

      {/* Dashboard Statistics */}

      <div className="dashboard-stats">

        {initialStats.map((item) => {
          const Icon = item.icon;
          const value = stats[item.key] || 0;

          return (
            <div
              className="dashboard-stat-card"
              key={item.key}
            >
              <div className={`stat-icon ${item.color}`}>
                <Icon size={23} />
              </div>

              <p>{item.title}</p>

              <h2>
                {item.key === "total_revenue"
                  ? formatMoney(value)
                  : Number(value).toLocaleString("en-LK")}
              </h2>

              <span className="stat-change">
                <TrendingUp size={14} />
                Live database data
              </span>
            </div>
          );
        })}

      </div>

      {/* Sales and Order Summary */}

      <div className="dashboard-content-grid">

        <section className="dashboard-panel sales-panel">

          <div className="dashboard-panel-heading">
            <div>
              <h3>Sales Overview</h3>
              <p>Paid revenue during the last 7 days</p>
            </div>

            <span className="sales-period">
              Last 7 Days
            </span>
          </div>

          <div className="sales-chart">

            {sales.map((item, index) => {
              const amount = Number(item.amount || 0);
              const height = (amount / maxSales) * 100;

              return (
                <div
                  className="sales-chart-column"
                  key={`${item.day}-${index}`}
                >
                  <div
                    className="sales-bar-area"
                    title={formatMoney(amount)}
                  >
                    <div
                      className="sales-bar"
                      style={{
                        height: `${
                          amount > 0 ? Math.max(height, 4) : 0
                        }%`,
                      }}
                    />
                  </div>

                  <span>{item.day}</span>
                </div>
              );
            })}

          </div>

          <p className="chart-note">
            Sales are calculated using Paid Revenue records.
          </p>

        </section>

        <section className="dashboard-panel quick-panel">

          <h3>Order Summary</h3>
          <p>Current order status</p>

          <div className="quick-order-item">

            <span className="quick-order-icon pending">
              <Clock size={18} />
            </span>

            <div>
              <strong>{orderSummary.pending || 0}</strong>
              <small>Pending Orders</small>
            </div>

          </div>

          <div className="quick-order-item">

            <span className="quick-order-icon processing">
              <Package size={18} />
            </span>

            <div>
              <strong>{orderSummary.processing || 0}</strong>
              <small>Processing Orders</small>
            </div>

          </div>

          <div className="quick-order-item">

            <span className="quick-order-icon delivered">
              <CheckCircle size={18} />
            </span>

            <div>
              <strong>{orderSummary.delivered || 0}</strong>
              <small>Completed Orders</small>
            </div>

          </div>

        </section>

      </div>

      {/* Recent Orders */}

      <section className="dashboard-panel recent-orders-panel">

        <div className="dashboard-panel-heading">

          <div>
            <h3>Recent Orders</h3>
            <p>Latest customer orders in your store</p>
          </div>

          <Link to="/admin/orders">
            View All Orders →
          </Link>

        </div>

        <div className="admin-table-wrapper">

          <table className="admin-dashboard-table">

            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Product</th>
                <th>Amount</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>

              {orders.length > 0 ? (

                orders.map((order, index) => (

                  <tr key={`${order.id}-${index}`}>

                    <td className="order-id">
                      {order.id}
                    </td>

                    <td>{order.customer || "-"}</td>

                    <td>
                      <div>{order.product || "-"}</div>
                      <small>{order.type}</small>
                    </td>

                    <td>
                      {order.amount === null ||
                      order.amount === undefined
                        ? "Price Pending"
                        : formatMoney(order.amount)}
                    </td>

                    <td>
                      <span
                        className={`order-status ${String(
                          order.status || ""
                        ).toLowerCase()}`}
                      >
                        {getStatusIcon(order.status)}
                        {order.status || "Pending"}
                      </span>
                    </td>

                  </tr>

                ))

              ) : (

                <tr>
                  <td
                    colSpan="5"
                    className="dashboard-no-orders"
                  >
                    No orders available.
                  </td>
                </tr>

              )}

            </tbody>

          </table>

        </div>

      </section>

    </div>
  );
}

export default AdminDashboard;
