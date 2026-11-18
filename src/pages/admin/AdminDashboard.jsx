
import {
  Package,
  ShoppingBag,
  Users,
  DollarSign,
  TrendingUp,
  Clock,
  CheckCircle,
  Truck,
} from "lucide-react";
import "./AdminDashboard.css";

const stats = [
  {
    title: "Total Revenue",
    value: "Rs. 245,000",
    change: "+12.5%",
    icon: DollarSign,
    color: "pink",
  },
  {
    title: "Total Orders",
    value: "156",
    change: "+8.2%",
    icon: ShoppingBag,
    color: "purple",
  },
  {
    title: "Total Products",
    value: "48",
    change: "+4.3%",
    icon: Package,
    color: "orange",
  },
  {
    title: "Total Customers",
    value: "120",
    change: "+10.1%",
    icon: Users,
    color: "green",
  },
];

const orders = [
  { id: "#TL1001", customer: "Nimal Perera", product: "Classic Brown Teddy", amount: "Rs. 4,500", status: "Delivered" },
  { id: "#TL1002", customer: "Kasuni Silva", product: "Graduation Teddy", amount: "Rs. 6,500", status: "Processing" },
  { id: "#TL1003", customer: "Amali Fernando", product: "Gift Box", amount: "Rs. 2,000", status: "Pending" },
  { id: "#TL1004", customer: "Sahan Kumara", product: "Cute Teddy Bear", amount: "Rs. 3,000", status: "Shipped" },
];

const sales = [
  { day: "Mon", height: 45 },
  { day: "Tue", height: 70 },
  { day: "Wed", height: 55 },
  { day: "Thu", height: 90 },
  { day: "Fri", height: 65 },
  { day: "Sat", height: 100 },
  { day: "Sun", height: 78 },
];

function AdminDashboard() {
  const getStatusIcon = (status) => {
    if (status === "Delivered") return <CheckCircle size={14} />;
    if (status === "Shipped") return <Truck size={14} />;
    if (status === "Processing") return <Clock size={14} />;
    return <Clock size={14} />;
  };

  return (
    <div className="admin-dashboard">
      <div className="dashboard-heading">
        <div>
          <h1>Dashboard Overview</h1>
          <p>Here is what's happening in your TeddyLove store today.</p>
        </div>
        <span className="dashboard-date">🧸 TeddyLove Store</span>
      </div>

      <div className="dashboard-stats">
        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <div className="dashboard-stat-card" key={item.title}>
              <div className={`stat-icon ${item.color}`}>
                <Icon size={23} />
              </div>
              <p>{item.title}</p>
              <h2>{item.value}</h2>
              <span className="stat-change">
                <TrendingUp size={14} /> {item.change} this month
              </span>
            </div>
          );
        })}
      </div>

      <div className="dashboard-content-grid">
        <section className="dashboard-panel sales-panel">
          <div className="dashboard-panel-heading">
            <div>
              <h3>Sales Overview</h3>
              <p>Your weekly sales performance</p>
            </div>
            <span className="sales-period">This Week</span>
          </div>

          <div className="sales-chart">
            {sales.map((item) => (
              <div className="sales-chart-column" key={item.day}>
                <div className="sales-bar-area">
                  <div
                    className="sales-bar"
                    style={{ height: `${item.height}%` }}
                  />
                </div>
                <span>{item.day}</span>
              </div>
            ))}
          </div>
          <p className="chart-note">Illustrative chart — connect actual sales data from the API.</p>
        </section>

        <section className="dashboard-panel quick-panel">
          <h3>Order Summary</h3>
          <p>Current order status</p>

          <div className="quick-order-item">
            <span className="quick-order-icon pending"><Clock size={18} /></span>
            <div><strong>12</strong><small>Pending Orders</small></div>
          </div>

          <div className="quick-order-item">
            <span className="quick-order-icon processing"><Package size={18} /></span>
            <div><strong>18</strong><small>Processing Orders</small></div>
          </div>

          <div className="quick-order-item">
            <span className="quick-order-icon delivered"><CheckCircle size={18} /></span>
            <div><strong>126</strong><small>Completed Orders</small></div>
          </div>
        </section>
      </div>

      <section className="dashboard-panel recent-orders-panel">
        <div className="dashboard-panel-heading">
          <div>
            <h3>Recent Orders</h3>
            <p>Latest customer orders in your store</p>
          </div>
          <a href="/admin/orders">View All Orders →</a>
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
              {orders.map((order) => (
                <tr key={order.id}>
                  <td className="order-id">{order.id}</td>
                  <td>{order.customer}</td>
                  <td>{order.product}</td>
                  <td>{order.amount}</td>
                  <td>
                    <span className={`order-status ${order.status.toLowerCase()}`}>
                      {getStatusIcon(order.status)}
                      {order.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default AdminDashboard;
