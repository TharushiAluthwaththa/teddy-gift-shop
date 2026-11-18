import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

function Profile() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login");
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  if (!user) {
    return (
      <div className="account-page">
        <div className="account-card">
          <h2>Please Login</h2>
          <p>You need to login to view your profile.</p>
          <button onClick={() => navigate("/login")}>
            Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="account-page">
      <div className="account-card">

        <div className="profile-avatar">
          {user.name?.trim().charAt(0).toUpperCase()}
        </div>

        <h1>My Profile</h1>
        <p className="account-subtitle">
          Welcome to your TeddyLove account.
        </p>

        <div className="profile-details">
          <div className="profile-detail">
            <span>Full Name</span>
            <strong>{user.name}</strong>
          </div>

          <div className="profile-detail">
            <span>Email Address</span>
            <strong>{user.email}</strong>
          </div>

          <div className="profile-detail">
            <span>Account Type</span>
            <strong>{user.role || "Customer"}</strong>
          </div>
        </div>

        <button
          className="account-primary-btn"
          onClick={handleLogout}
        >
          Logout
        </button>

      </div>
    </div>
  );
}

export default Profile;