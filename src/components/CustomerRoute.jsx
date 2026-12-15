
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function CustomerRoute() {
  const { user, loading, isCustomer } = useAuth();

  if (loading) {
    return (
      <div style={{ textAlign: "center", padding: "50px" }}>
        Checking customer access...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!isCustomer) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  return <Outlet />;
}

export default CustomerRoute;
