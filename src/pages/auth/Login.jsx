
import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Eye, EyeOff, LockKeyhole, Mail } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import SEO from "../../components/SEO";
import "../../styles/Auth.css";

function Login() {
  const navigate = useNavigate();
  const location = useLocation();

  const {
    login,
    resendVerificationEmail,
    user,
    loading: authLoading,
  } = useAuth();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [emailNotVerified, setEmailNotVerified] = useState(false);

  useEffect(() => {
    if (!authLoading && user) {
      if (user.role === "admin") {
        navigate("/admin/dashboard", { replace: true });
      } else if (user.role === "customer") {
        navigate(location.state?.from || "/", {
          replace: true,
        });
      }
    }
  }, [user, authLoading, navigate, location.state]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
    setSuccess("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");
    setEmailNotVerified(false);

    const email = form.email.trim();

    if (!email || !form.password) {
      setError("Please enter your email and password.");
      return;
    }

    try {
      setLoading(true);

      const loggedInUser = await login(email, form.password, "any");

      setForm({
        email: "",
        password: "",
      });

      if (loggedInUser.role === "admin") {
        navigate("/admin/dashboard", { replace: true });
      } else if (loggedInUser.role === "customer") {
        navigate(location.state?.from || "/", {
          replace: true,
        });
      } else {
        setError("Your account does not have a valid role.");
      }
    } catch (err) {
      console.error("Login error:", err);

      if (err.message === "EMAIL_NOT_VERIFIED") {
        setEmailNotVerified(true);
        setError(
          "Please verify your email address before logging in. Check your inbox for the verification link."
        );
      } else if (err.response?.status === 422) {
        setError(
          err.response.data.message ||
          err.response.data.errors?.email?.[0] ||
          "Incorrect email or password."
        );
      } else if (err.response?.status === 401) {
        setError("Incorrect email or password.");
      } else {
        setError(
          err.message || "Unable to login. Please try again."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const handleResendVerification = async () => {
    setError("");
    setSuccess("");

    try {
      setResendLoading(true);

      await resendVerificationEmail(form.email.trim());

      setSuccess(
        "Verification email sent successfully! Please check your inbox."
      );
    } catch (err) {
      console.error("Resend verification error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to send verification email. Please try again."
      );
    } finally {
      setResendLoading(false);
    }
  };

  if (authLoading || user) {
    return null;
  }

  return (
    <div className="auth-page">
      <SEO
        title="Login to Your Account"
        description="Login to your LUVINA account to manage your orders, wishlist and handmade product shopping."
        noIndex={true}
      />

      <div className="auth-card">

        <div className="auth-header">
          <h1>Welcome Back!</h1>
          <p>Login to your LUVINA account.</p>
        </div>

        {error && (
          <div className="auth-error" role="alert">
            {error}
          </div>
        )}

        {success && (
          <div
            role="status"
            style={{
              background: "#f0fff4",
              color: "#287a45",
              padding: "12px",
              borderRadius: "8px",
              marginBottom: "15px",
              fontSize: "14px",
            }}
          >
            {success}
          </div>
        )}

        {emailNotVerified && (
          <div
            style={{
              textAlign: "center",
              marginBottom: "20px",
              padding: "18px",
              background: "#fff7f9",
              border: "1px solid #f1d5df",
              borderRadius: "12px",
            }}
          >
            <Mail
              size={32}
              color="#bd7894"
              style={{ marginBottom: "10px" }}
            />

            <h3 style={{ margin: "0 0 8px", color: "#49343d" }}>
              Email Verification Required
            </h3>

            <p style={{ fontSize: "14px", color: "#755d67" }}>
              Didn't receive the verification email? Click below
              to receive a new verification link.
            </p>

            <button
              type="button"
              onClick={handleResendVerification}
              disabled={resendLoading || !form.email.trim()}
              className="auth-button"
              style={{ marginTop: "10px" }}
            >
              {resendLoading
                ? "Sending..."
                : "Resend Verification Email"}
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} autoComplete="off">

          <div className="form-group">
            <label htmlFor="login-email">Email Address</label>

            <div className="input-wrapper">
              <Mail size={19} />

              <input
                type="email"
                id="login-email"
                name="email"
                placeholder="Enter your email"
                value={form.email}
                onChange={handleChange}
                autoComplete="off"
                autoCapitalize="none"
                spellCheck="false"
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="login-password">Password</label>

            <div className="input-wrapper">
              <LockKeyhole size={19} />

              <input
                type={showPassword ? "text" : "password"}
                id="login-password"
                name="password"
                placeholder="Enter your password"
                value={form.password}
                onChange={handleChange}
                autoComplete="new-password"
                required
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={
                  showPassword ? "Hide password" : "Show password"
                }
              >
                {showPassword ? (
                  <EyeOff size={19} />
                ) : (
                  <Eye size={19} />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="auth-button"
            disabled={loading}
          >
            {loading ? "Logging in..." : "Login"}
          </button>

        </form>

        <p className="auth-footer">
          Don't have an account?{" "}
          <Link to="/register">Create Account</Link>
        </p>

      </div>
    </div>
  );
}

export default Login;
