
import { useState, useEffect, useCallback } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [customizeOpen, setCustomizeOpen] = useState(false);

  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notificationLoading, setNotificationLoading] = useState(false);
  const [notificationError, setNotificationError] = useState("");

  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const firstLetter = user?.name
    ? user.name.trim().charAt(0).toUpperCase()
    : "";

  const isCustomer = isAuthenticated && user?.role === "customer";

  const closeMenu = () => {
    setMenuOpen(false);
    setCategoriesOpen(false);
    setCustomizeOpen(false);
    setNotificationsOpen(false);
  };

  const toggleCategories = () => {
    setCategoriesOpen((previous) => !previous);
    setCustomizeOpen(false);
  };

  const toggleCustomize = () => {
    setCustomizeOpen((previous) => !previous);
    setCategoriesOpen(false);
  };

  // Fetch notifications
  const fetchNotifications = useCallback(async () => {
    if (!isCustomer) return;

    try {
      const response = await api.get("/notifications");

      setNotifications(response.data.notifications || []);
      setUnreadCount(Number(response.data.unread_count || 0));
      setNotificationError("");
    } catch (error) {
      console.error("Notification loading failed:", error);

      setNotificationError(
        error.response?.data?.message ||
        "Unable to load notifications."
      );
    }
  }, [isCustomer]);

  // Automatic notification refresh
  useEffect(() => {
    if (!isCustomer) {
      setNotifications([]);
      setUnreadCount(0);
      setNotificationsOpen(false);
      return;
    }

    fetchNotifications();

    const interval = setInterval(() => {
      fetchNotifications();
    }, 30000);

    return () => clearInterval(interval);
  }, [isCustomer, fetchNotifications]);

  // Toggle notifications
  const toggleNotifications = async () => {
    const nextState = !notificationsOpen;

    setNotificationsOpen(nextState);

    if (nextState) {
      setNotificationLoading(true);

      try {
        await fetchNotifications();
      } finally {
        setNotificationLoading(false);
      }
    }
  };

  // Open notification
  const handleNotificationClick = async (notification) => {
    try {
      if (!notification.read_at) {
        await api.patch(
          `/notifications/${notification.id}/read`
        );

        setUnreadCount((previous) => Math.max(0, previous - 1));

        setNotifications((previous) =>
          previous.map((item) =>
            item.id === notification.id
              ? {
                  ...item,
                  read_at: new Date().toISOString(),
                }
              : item
          )
        );
      }

      closeMenu();

      const orderId = notification.data?.order_id;

      if (orderId) {
        navigate(`/order/${orderId}`);
      } else {
        navigate("/my-orders");
      }
    } catch (error) {
      console.error("Unable to open notification:", error);

      alert(
        error.response?.data?.message ||
        "Unable to open notification."
      );
    }
  };

  // Mark all notifications as read
  const markAllAsRead = async () => {
    try {
      await api.patch("/notifications/read-all");

      setNotifications((previous) =>
        previous.map((item) => ({
          ...item,
          read_at: item.read_at || new Date().toISOString(),
        }))
      );

      setUnreadCount(0);
    } catch (error) {
      console.error("Unable to mark all as read:", error);
      alert("Unable to mark notifications as read.");
    }
  };

  // Logout
  const handleLogout = async () => {
    try {
      await logout();
      closeMenu();
      setNotifications([]);
      setUnreadCount(0);
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  // Notification content (shared by desktop and mobile)
  const notificationContent = (
    <>
      <div className="notification-header">
        <div>
          <h3>Notifications</h3>
          <span>{unreadCount} unread</span>
        </div>

        {unreadCount > 0 && (
          <button
            className="mark-all-btn"
            onClick={markAllAsRead}
          >
            Mark all as read
          </button>
        )}
      </div>

      <div className="notification-list">
        {notificationLoading ? (
          <p className="notification-empty">
            Loading notifications...
          </p>
        ) : notificationError ? (
          <div className="notification-empty">
            <p>{notificationError}</p>

            <button
              className="mark-all-btn"
              onClick={fetchNotifications}
            >
              Try Again
            </button>
          </div>
        ) : notifications.length === 0 ? (
          <div className="notification-empty">
            <span>🔔</span>
            <p>No notifications yet</p>
          </div>
        ) : (
          notifications.map((notification) => (
            <button
              key={notification.id}
              className={`notification-item ${
                !notification.read_at ? "unread" : ""
              }`}
              onClick={() => handleNotificationClick(notification)}
            >
              <span className="notification-icon">📦</span>

              <span className="notification-content">
                <strong>
                  {notification.data?.title || "Order Notification"}
                </strong>

                <span>
                  {notification.data?.message ||
                    "Your order has been updated."}
                </span>

                <small>
                  {notification.created_at
                    ? new Date(notification.created_at).toLocaleString("en-LK")
                    : ""}
                </small>
              </span>

              {!notification.read_at && (
                <span className="unread-dot"></span>
              )}
            </button>
          ))
        )}
      </div>

      <Link
        to="/my-orders"
        className="notification-footer"
        onClick={closeMenu}
      >
        View My Orders
      </Link>
    </>
  );

  return (
    <header className="navbar">
      <div className="nav-container">

        {/* Logo 
        <Link to="/" className="logo" onClick={closeMenu}>
           <span>Luvina</span>
        </Link>
    */}


    {/* Logo */}
   <Link to="/" className="logo" onClick={closeMenu}>
   
     <img
        src="/images/luvina.jpeg"
        alt="Luvina "
         className="logo-image"

       />
         <span>Luvina</span>
     </Link>

        {/* Desktop Navigation */}
        <nav className="nav-links desktop-nav">

          <NavLink to="/" onClick={closeMenu}>Home</NavLink>
          <NavLink to="/shop" onClick={closeMenu}>Shop</NavLink>

          <div className="nav-dropdown">
            <button
              className="dropdown-trigger"
              onClick={toggleCategories}
            >
              Categories <span></span>
            </button>

            <div className={categoriesOpen ? "dropdown-menu show" : "dropdown-menu"}>
              <NavLink to="/teddy" onClick={closeMenu}>
                🧸 Teddy Bears
              </NavLink>

              <NavLink to="/gift-items" onClick={closeMenu}>
                🎁 Gift Items
              </NavLink>
            </div>
          </div>

          <div className="nav-dropdown">
            <button
              className="dropdown-trigger"
              onClick={toggleCustomize}
            >
              Customize <span></span>
            </button>

            <div className={customizeOpen ? "dropdown-menu show" : "dropdown-menu"}>
              <NavLink to="/customize-teddy" onClick={closeMenu}>
                🧸 Teddy & Gift Customization
              </NavLink>
            </div>
          </div>

          <NavLink to="/about" onClick={closeMenu}>About</NavLink>
          <NavLink to="/contact" onClick={closeMenu}>Contact</NavLink>

          <Link to="/wishlist" className="wishlist-link" onClick={closeMenu}>
            ♡
          </Link>
        </nav>

        {/* Desktop Actions */}
        <div className="nav-actions desktop-actions">

          {isCustomer && (
            <div className="notification-wrapper">
              <button
                className="notification-bell"
                onClick={toggleNotifications}
                title="Notifications"
                aria-label="Notifications"
              >
                🔔
                {unreadCount > 0 && (
                  <span className="notification-badge">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
              </button>

              {notificationsOpen && (
                <div className="notification-dropdown">
                  {notificationContent}
                </div>
              )}
            </div>
          )}

          <Link to="/cart" title="Shopping Cart" onClick={closeMenu}>
            🛒
          </Link>

          {isAuthenticated ? (
            <div className="nav-user">
              <Link
                to="/profile"
                className="user-avatar"
                title={user?.name || "My Profile"}
                onClick={closeMenu}
              >
                {firstLetter || "U"}
              </Link>

              <button
                className="nav-logout-btn"
                onClick={handleLogout}
              >
                Logout
              </button>
            </div>
          ) : (
            <Link to="/login" className="login-btn" onClick={closeMenu}>
              Login
            </Link>
          )}
        </div>

        {/* Mobile Actions: Avatar + Menu */}
        <div className="mobile-actions">

          {isAuthenticated ? (
            <Link
              to="/profile"
              className="user-avatar"
              title={user?.name || "My Profile"}
              onClick={closeMenu}
            >
              {firstLetter || "U"}
            </Link>
          ) : (
            <Link
              to="/login"
              className="user-avatar"
              title="Login"
              onClick={closeMenu}
            >
              👤
            </Link>
          )}

          <button
            className="menu-toggle"
            onClick={() => setMenuOpen((previous) => !previous)}
            aria-label="Open menu"
            aria-expanded={menuOpen}
          >
            ☰
          </button>
        </div>
      </div>

      {/* Mobile Overlay */}
      <div
        className={menuOpen ? "sidebar-overlay show" : "sidebar-overlay"}
        onClick={closeMenu}
      ></div>

      {/* Right Sidebar */}
      <aside className={menuOpen ? "mobile-sidebar open" : "mobile-sidebar"}>

        <div className="sidebar-header">
          <h3>🧸 Teddy<span>Love</span></h3>

          <button
            className="sidebar-close"
            onClick={closeMenu}
            aria-label="Close menu"
          >
            ×
          </button>
        </div>

        <div className="sidebar-user">
          {isAuthenticated ? (
            <>
              <div className="user-avatar">
                {firstLetter || "U"}
              </div>
              <div>
                <strong>{user?.name || "My Account"}</strong>
                <small>Welcome back!</small>
              </div>
            </>
          ) : (
            <>
              <div className="user-avatar">👤</div>
              <div>
                <strong>Welcome to TeddyLove</strong>
                <small>Please login to your account</small>
              </div>
            </>
          )}
        </div>

        <nav className="sidebar-nav">

          <NavLink to="/" onClick={closeMenu}>⌂ Home</NavLink>
          <NavLink to="/shop" onClick={closeMenu}>🛍 Shop All</NavLink>
          <NavLink to="/teddy" onClick={closeMenu}>🧸 Teddy Bears</NavLink>
          <NavLink to="/gift-items" onClick={closeMenu}>🎁 Gift Items</NavLink>
          <NavLink to="/customize-teddy" onClick={closeMenu}>✨ Customize</NavLink>
          <NavLink to="/about" onClick={closeMenu}>♡ About</NavLink>
          <NavLink to="/contact" onClick={closeMenu}>✉ Contact</NavLink>
          <NavLink to="/wishlist" onClick={closeMenu}>♡ My Wishlist</NavLink>

          <div className="sidebar-divider"></div>

          {isCustomer && (
            <>
              <button
                className="sidebar-link"
                onClick={toggleNotifications}
              >
                🔔 Notifications
                {unreadCount > 0 && (
                  <span className="notification-badge">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
              </button>

              {notificationsOpen && (
                <div className="sidebar-notifications">
                  {notificationContent}
                </div>
              )}
            </>
          )}

          <NavLink to="/cart" onClick={closeMenu}>🛒 My Cart</NavLink>

          {isAuthenticated ? (
            <>
              <NavLink to="/profile" onClick={closeMenu}>👤 My Profile</NavLink>
              <NavLink to="/my-orders" onClick={closeMenu}>📦 My Orders</NavLink>

              <button
                className="sidebar-link logout-sidebar"
                onClick={handleLogout}
              >
                ↪ Logout
              </button>
            </>
          ) : (
            <NavLink to="/login" onClick={closeMenu}>👤 Login / Register</NavLink>
          )}
        </nav>
      </aside>
    </header>
  );
}

export default Navbar;
