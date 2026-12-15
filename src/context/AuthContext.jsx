
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import api from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check logged-in user when website loads
  useEffect(() => {
    const checkUser = async () => {
      const token = localStorage.getItem("auth_token");

      if (!token) {
        setUser(null);
        setLoading(false);
        return;
      }

      try {
        const response = await api.get("/user");
        setUser(response.data);
      } catch (error) {
        console.error("Authentication check failed:", error);

        localStorage.removeItem("auth_token");
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    checkUser();
  }, []);

  // Login - Customer and Admin
  const login = async (
    email,
    password,
    expectedRole = "any"
  ) => {
    try {
      const response = await api.post("/login", {
        email,
        password,
      });

      const {
        user: loggedInUser,
        token,
      } = response.data;

      // Check account role
      if (
        expectedRole !== "any" &&
        loggedInUser.role !== expectedRole
      ) {
        localStorage.setItem("auth_token", token);

        try {
          await api.post("/logout");
        } catch (error) {
          console.error("Temporary token logout failed:", error);
        } finally {
          localStorage.removeItem("auth_token");
        }

        throw new Error(
          expectedRole === "admin"
            ? "CUSTOMER_LOGIN_NOT_ALLOWED"
            : "ADMIN_LOGIN_NOT_ALLOWED"
        );
      }

      localStorage.setItem("auth_token", token);
      setUser(loggedInUser);

      return loggedInUser;

    } catch (error) {
      if (
        error.response?.status === 403 &&
        error.response?.data?.email_not_verified
      ) {
        throw new Error("EMAIL_NOT_VERIFIED");
      }

      throw error;
    }
  };

  // Register - Customer accounts only
  const register = async (formData) => {
    const response = await api.post(
      "/register",
      formData
    );

    // Registration does not automatically log in
    localStorage.removeItem("auth_token");
    setUser(null);

    return response.data;
  };

  // Resend verification email
  const resendVerificationEmail = async (email) => {
    const response = await api.post(
      "/email/resend",
      { email }
    );

    return response.data;
  };

  // Logout
  const logout = async () => {
    try {
      await api.post("/logout");
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      localStorage.removeItem("auth_token");
      setUser(null);
    }
  };

  const value = {
    user,
    loading,
    login,
    register,
    resendVerificationEmail,
    logout,
    isAuthenticated: Boolean(user),
    isAdmin: user?.role === "admin",
    isCustomer: user?.role === "customer",
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
