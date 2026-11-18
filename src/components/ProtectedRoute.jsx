
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function ProtectedRoute({ adminOnly = false }) {
  const {
    user,
    loading,
    isAdmin
  } = useAuth();

  if (loading) {
    return <p>Loading...</p>;
  }

  // Check authentication
  if (!user) {
    return (
      <Navigate to="/login" replace />
    );
  }

  // Check admin permission
  if (adminOnly && !isAdmin) {
    return (
      <Navigate to="/" replace />
    );
  }

  return <Outlet />;
}

export default ProtectedRoute;
