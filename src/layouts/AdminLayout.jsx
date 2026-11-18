import { useState } from "react";
import { Outlet, NavLink, useNavigate } from "react-router-dom";

import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Users,
  Settings,
  LogOut,
  Menu,
  X,
  Store,
  Tags,
  ChartNoAxesCombined,
  Bell,
  ChevronRight,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import "./AdminLayout.css";

function AdminLayout() {
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const adminLinks = [
    { path: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { path: "/admin/products", label: "Products", icon: Package },
    { path: "/admin/categories", label: "Categories", icon: Tags },
    { path: "/admin/orders", label: "Orders", icon: ShoppingBag },
    { path: "/admin/customers", label: "Customers", icon: Users },
    { path: "/admin/revenue", label: "Revenue", icon: ChartNoAxesCombined },
    { path: "/admin/settings", label: "Settings", icon: Settings },
  ];

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/admin/login", { replace: true });
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const closeSidebar = () => setSidebarOpen(false);

  return (
    <div className="admin-layout">
      {sidebarOpen && (
        <div className="admin-sidebar-overlay" onClick={closeSidebar} />
      )}

      <aside className={`admin-sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <div className="admin-brand">
          <div className="admin-brand-icon">🧸</div>
          <div>
            <h2>TeddyLove</h2>
            <span>ADMIN PANEL</span>
          </div>

          <button
            className="admin-sidebar-close"
            onClick={closeSidebar}
            aria-label="Close sidebar"
          >
            <X size={21} />
          </button>
        </div>

        <div className="admin-profile">
          <div className="admin-avatar">
            {user?.name?.charAt(0)?.toUpperCase() || "A"}
          </div>

          <div className="admin-profile-info">
            <h4>{user?.name || "Administrator"}</h4>
            <span>Store Admin</span>
          </div>
        </div>

        <nav className="admin-nav">
          <p className="admin-nav-heading">MENU</p>

          {adminLinks.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end
                onClick={closeSidebar}
                className={({ isActive }) =>
                  isActive ? "admin-link active" : "admin-link"
                }
              >
                <Icon size={19} />
                <span>{item.label}</span>
                <ChevronRight className="admin-link-arrow" size={16} />
              </NavLink>
            );
          })}
        </nav>

        <div className="admin-sidebar-bottom">
          <div className="admin-help-card">
            <span>🧸</span>
            <h4>Welcome to TeddyLove!</h4>
            <p>Manage your store from one place.</p>
          </div>

          <button className="admin-logout" onClick={handleLogout}>
            <LogOut size={19} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <div className="admin-topbar-left">
            <button
              className="admin-menu-toggle"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              aria-label="Toggle sidebar"
            >
              <Menu size={23} />
            </button>

            <div>
              <h3>Admin Dashboard</h3>
              <p>Welcome back to your store management</p>
            </div>
          </div>

          <div className="admin-topbar-right">
            <button
              className="admin-notification-btn"
              type="button"
              aria-label="Notifications"
              title="Notifications"
            >
              <Bell size={20} />
            </button>

            <div className="admin-topbar-user">
              <div className="admin-avatar small">
                {user?.name?.charAt(0)?.toUpperCase() || "A"}
              </div>
              <div>
                <strong>{user?.name || "Admin"}</strong>
                <span>Administrator</span>
              </div>
            </div>
          </div>
        </header>

        <main className="admin-page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;