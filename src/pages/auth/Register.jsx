
import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import SEO from "../../components/SEO";

function Register() {
  const {
    register,
    resendVerificationEmail,
  } = useAuth();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    password_confirmation: "",
  });

  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [registered, setRegistered] = useState(false);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (form.password.length < 8) {
      setError(
        "Password must contain at least 8 characters."
      );
      return;
    }

    if (form.password !== form.password_confirmation) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      await register(form);

      setRegistered(true);

    } catch (err) {
      if (err.response?.status === 422) {
        const errors = err.response.data.errors;

        if (errors) {
          setError(
            Object.values(errors).flat().join(" ")
          );
        } else {
          setError(err.response.data.message);
        }
      } else {
        setError(
          err.response?.data?.message ||
          "Registration failed. Please try again."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const handleResendEmail = async () => {
    setError("");
    setSuccess("");

    try {
      setResendLoading(true);

      await resendVerificationEmail(form.email);

      setSuccess(
        "If your account is still unverified, a verification email has been sent. Please check your inbox."
      );

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to resend verification email. Please try again."
      );
    } finally {
      setResendLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <SEO
        title="Create Your LUVINA Account"
        description="Create a LUVINA account to explore handmade flowers, decorative lamps and unique gifts, and manage your orders."
        noIndex={true}
      />

      <div className="auth-card">

        {registered ? (
          <>
            <div className="auth-header">
              <h1>Check Your Email!</h1>

              <p>
                Thank you for joining LUVINA.
              </p>
            </div>

            <div style={{
              textAlign: "center",
              padding: "15px 0"
            }}>
              <div style={{
                fontSize: "45px",
                marginBottom: "15px"
              }}>
                💌
              </div>

              <p>
                We have sent a verification link to:
              </p>

              <strong>{form.email}</strong>

              <p style={{ marginTop: "15px" }}>
                Please open your email and click the
                verification link to activate your account.
              </p>

              <p>
                After verifying your email, you can log in
                to your LUVINA account.
              </p>
            </div>

            {success && (
              <div
                style={{
                  color: "green",
                  textAlign: "center",
                  margin: "15px 0"
                }}
                role="status"
              >
                {success}
              </div>
            )}

            {error && (
              <div className="auth-error" role="alert">
                {error}
              </div>
            )}

            <button
              type="button"
              className="auth-button"
              onClick={handleResendEmail}
              disabled={resendLoading}
            >
              {resendLoading
                ? "Sending..."
                : "Resend Verification Email"}
            </button>

            <p className="auth-footer">
              Already verified?{" "}
              <Link to="/login">Login</Link>
            </p>
          </>
        ) : (
          <>
            <div className="auth-header">
              <h1>Create Account</h1>

              <p>
                Join LUVINA and discover lovely handmade products.
              </p>
            </div>

            {error && (
              <div className="auth-error" role="alert">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>

              <div className="form-group">
                <label htmlFor="name">
                  Full Name
                </label>

                <input
                  type="text"
                  id="name"
                  name="name"
                  placeholder="Enter your full name"
                  value={form.name}
                  onChange={handleChange}
                  autoComplete="name"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="email">
                  Email Address
                </label>

                <input
                  type="email"
                  id="email"
                  name="email"
                  placeholder="Enter your email"
                  value={form.email}
                  onChange={handleChange}
                  autoComplete="email"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="password">
                  Password
                </label>

                <input
                  type="password"
                  id="password"
                  name="password"
                  placeholder="Minimum 8 characters"
                  value={form.password}
                  onChange={handleChange}
                  autoComplete="new-password"
                  minLength={8}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="password_confirmation">
                  Confirm Password
                </label>

                <input
                  type="password"
                  id="password_confirmation"
                  name="password_confirmation"
                  placeholder="Re-enter your password"
                  value={form.password_confirmation}
                  onChange={handleChange}
                  autoComplete="new-password"
                  required
                />
              </div>

              <button
                type="submit"
                className="auth-button"
                disabled={loading}
              >
                {loading
                  ? "Creating Account..."
                  : "Register"}
              </button>

            </form>

            <p className="auth-footer">
              Already have an account?{" "}
              <Link to="/login">Login</Link>
            </p>
          </>
        )}

      </div>
    </div>
  );
}

export default Register;
