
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

  // Check logged-in user
  useEffect(() => {
    const token = localStorage.getItem("auth_token");

    if (!token) {
      setLoading(false);
      return;
    }

    api.get("/user")
      .then((response) => {
        setUser(response.data);
      })
      .catch(() => {
        localStorage.removeItem("auth_token");
        setUser(null);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  // Login
  const login = async (email, password) => {
    const response = await api.post("/login", {
      email,
      password,
    });

    const { user, token } = response.data;

    localStorage.setItem("auth_token", token);
    setUser(user);

    return user;
  };

  // Register
  const register = async (formData) => {
    const response = await api.post(
      "/register",
      formData
    );

    const { user, token } = response.data;

    localStorage.setItem("auth_token", token);
    setUser(user);

    return user;
  };

  // Logout
  const logout = async () => {
    try {
      await api.post("/logout");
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
    logout,
    isAuthenticated: Boolean(user),
    isAdmin: user?.role === "admin",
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
