
import React, { useEffect, useState } from "react";
import api from "../../services/api";
import "./AdminRevenue.css";

function AdminRevenue() {
  const [summary, setSummary] = useState({
    total_revenue: 0,
    delivered_revenue: 0,
    today_revenue: 0,
    total_orders: 0,
    delivered_orders: 0,
    pending_orders: 0,
  });

  const [monthlyRevenue, setMonthlyRevenue] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchRevenue();
  }, []);

  const fetchRevenue = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/admin/revenue");

      if (response.data.success) {
        setSummary(response.data.summary || {});
        setMonthlyRevenue(response.data.monthly_revenue || []);
        setTransactions(response.data.recent_transactions || []);
      }
    } catch (err) {
      console.error("Revenue loading error:", err);
      setError(
        err.response?.data?.message ||
        "Revenue data loading failed. Please try again."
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

  const maxRevenue = Math.max(
    ...monthlyRevenue.map((item) => Number(item.revenue || 0)),
    1
  );

  if (loading) {
    return (
      <div className="revenue-loading">
        Loading revenue information...
      </div>
    );
  }

  if (error) {
    return (
      <div className="revenue-page">
        <div className="revenue-error">
          {error}
          <button onClick={fetchRevenue}>Try Again</button>
        </div>
      </div>
    );
  }

  return (
    <div className="revenue-page">
      <div className="revenue-header">
        <div>
          <h1>Revenue Overview</h1>
          <p>Track your TeddyLove shop order revenue.</p>
        </div>

        <button
          className="revenue-refresh-btn"
          onClick={fetchRevenue}
        >
          ↻ Refresh
        </button>
      </div>

      {/* Revenue Summary Cards */}
      <div className="revenue-summary-grid">
        <div className="revenue-card total-revenue-card">
          <div className="revenue-card-icon">💰</div>
          <p>Total Order Value</p>
          <h2>{formatMoney(summary.total_revenue)}</h2>
          <span>Non-cancelled shop orders</span>
        </div>

        <div className="revenue-card delivered-revenue-card">
          <div className="revenue-card-icon">✅</div>
          <p>Delivered Revenue</p>
          <h2>{formatMoney(summary.delivered_revenue)}</h2>
          <span>{summary.delivered_orders || 0} delivered orders</span>
        </div>

        <div className="revenue-card today-revenue-card">
          <div className="revenue-card-icon">📅</div>
          <p>Today's Order Value</p>
          <h2>{formatMoney(summary.today_revenue)}</h2>
          <span>Today's non-cancelled orders</span>
        </div>

        <div className="revenue-card orders-revenue-card">
          <div className="revenue-card-icon">📦</div>
          <p>Total Shop Orders</p>
          <h2>{summary.total_orders || 0}</h2>
          <span>{summary.pending_orders || 0} pending orders</span>
        </div>
      </div>

      {/* Monthly Revenue Chart */}
      <div className="revenue-section">
        <div className="revenue-section-header">
          <div>
            <h2>Monthly Revenue</h2>
            <p>Shop order value for the last six months</p>
          </div>
        </div>

        {monthlyRevenue.length === 0 ? (
          <div className="revenue-empty">
            No monthly revenue data available.
          </div>
        ) : (
          <div className="revenue-chart">
            {monthlyRevenue.map((item, index) => {
              const amount = Number(item.revenue || 0);
              const height = (amount / maxRevenue) * 100;

              return (
                <div className="revenue-chart-column" key={index}>
                  <div className="revenue-chart-value">
                    {amount > 0
                      ? `Rs. ${amount.toLocaleString("en-LK")}`
                      : "Rs. 0"}
                  </div>

                  <div className="revenue-chart-bar-area">
                    <div
                      className="revenue-chart-bar"
                      style={{
                        height: `${Math.max(height, amount > 0 ? 5 : 0)}%`,
                      }}
                      title={formatMoney(amount)}
                    />
                  </div>

                  <div className="revenue-chart-month">
                    {item.month}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Recent Transactions */}
      <div className="revenue-section">
        <div className="revenue-section-header">
          <div>
            <h2>Recent Transactions</h2>
            <p>Latest shop orders</p>
          </div>
        </div>

        <div className="revenue-table-wrapper">
          <table className="revenue-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Phone</th>
                <th>Payment Method</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>

            <tbody>
              {transactions.length > 0 ? (
                transactions.map((transaction) => (
                  <tr key={transaction.id}>
                    <td>
                      <strong>{transaction.order_number}</strong>
                    </td>

                    <td>{transaction.customer_name}</td>
                    <td>{transaction.phone || "-"}</td>
                    <td>{transaction.payment_method || "-"}</td>

                    <td className="revenue-amount">
                      {formatMoney(transaction.total)}
                    </td>

                    <td>
                      <span
                        className={`revenue-status ${String(
                          transaction.status || ""
                        ).toLowerCase()}`}
                      >
                        {transaction.status}
                      </span>
                    </td>

                    <td>
                      {transaction.created_at
                        ? new Date(
                            transaction.created_at
                          ).toLocaleDateString("en-GB")
                        : "-"}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="revenue-empty">
                    No transactions found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default AdminRevenue;
