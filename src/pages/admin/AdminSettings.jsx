
import React, { useEffect, useState } from "react";
import api from "../../services/api";

function AdminSettings() {
  const [settings, setSettings] = useState({
    store_name: "LUVINA",
    store_email: "",
    store_phone: "",
    store_address: "",
    store_logo: "",
    teddy_gift_whatsapp: "",
    graduation_whatsapp: "",
    facebook_url: "",
    instagram_url: "",
    tiktok_url: "",
    currency: "LKR",
    delivery_information: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Admin Login Details
  const [loginDetails, setLoginDetails] = useState({
    current_password: "",
    new_email: "",
    new_password: "",
    new_password_confirmation: "",
  });

  const [loginSaving, setLoginSaving] = useState(false);
  const [loginMessage, setLoginMessage] = useState("");
  const [loginError, setLoginError] = useState("");

  // Load settings
  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/admin/settings");
      const data = response.data.settings || response.data;

      setSettings((prev) => ({
        ...prev,
        ...data,
      }));
    } catch (err) {
      console.error("Settings loading error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to load settings. Please check the API route."
      );
    } finally {
      setLoading(false);
    }
  };

  // Store settings input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setSettings((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Save Store Settings
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setMessage("");
      setError("");

      const response = await api.put("/admin/settings", settings);

      setMessage(
        response.data.message || "Settings updated successfully!"
      );

      if (response.data.settings) {
        setSettings((prev) => ({
          ...prev,
          ...response.data.settings,
        }));
      }
    } catch (err) {
      console.error("Settings saving error:", err);

      if (err.response?.status === 422) {
        setError(
          Object.values(err.response.data.errors || {})
            .flat()
            .join(" ")
          || "Please check the entered information."
        );
      } else {
        setError(
          err.response?.data?.message ||
          "Settings update failed. Please try again."
        );
      }
    } finally {
      setSaving(false);
    }
  };

  // Admin login input changes
  const handleLoginChange = (e) => {
    const { name, value } = e.target;

    setLoginDetails((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Update Admin Email / Password
  const handleLoginSubmit = async (e) => {
    e.preventDefault();

    setLoginMessage("");
    setLoginError("");

    if (!loginDetails.new_email && !loginDetails.new_password) {
      setLoginError("Please enter a new email or a new password.");
      return;
    }

    if (
      loginDetails.new_password &&
      loginDetails.new_password !==
        loginDetails.new_password_confirmation
    ) {
      setLoginError("New passwords do not match.");
      return;
    }

    try {
      setLoginSaving(true);

      const response = await api.put("/admin/login-details", {
        current_password: loginDetails.current_password,
        new_email: loginDetails.new_email || undefined,
        new_password: loginDetails.new_password || undefined,
        new_password_confirmation:
          loginDetails.new_password_confirmation || undefined,
      });

      setLoginMessage(
        response.data.message ||
        "Admin login details updated successfully!"
      );

      setLoginDetails({
        current_password: "",
        new_email: "",
        new_password: "",
        new_password_confirmation: "",
      });
    } catch (err) {
      console.error("Admin login update error:", err);

      if (err.response?.status === 422) {
        const errors = err.response.data.errors;

        setLoginError(
          errors
            ? Object.values(errors).flat().join(" ")
            : err.response.data.message ||
              "Please check your entered information."
        );
      } else {
        setLoginError(
          err.response?.data?.message ||
          "Unable to update admin login details."
        );
      }
    } finally {
      setLoginSaving(false);
    }
  };

  const inputStyle = {
    width: "100%",
    padding: "12px",
    border: "1px solid #ddd",
    borderRadius: "8px",
    fontSize: "14px",
    boxSizing: "border-box",
    marginTop: "6px",
  };

  const fieldStyle = {
    marginBottom: "18px",
  };

  const sectionStyle = {
    background: "#fff",
    padding: "24px",
    borderRadius: "12px",
    marginBottom: "22px",
    boxShadow: "0 2px 10px rgba(0,0,0,0.05)",
  };

  const renderInput = (label, name, type = "text") => (
    <div style={fieldStyle}>
      <label style={{ fontWeight: "600", fontSize: "14px" }}>
        {label}
      </label>

      <input
        type={type}
        name={name}
        value={settings[name] ?? ""}
        onChange={handleChange}
        style={inputStyle}
        placeholder={`Enter ${label}`}
      />
    </div>
  );

  if (loading) {
    return (
      <div style={{ padding: "30px" }}>
        Loading settings...
      </div>
    );
  }

  return (
    <div
      style={{
        padding: "25px",
        background: "#f8f8fa",
        minHeight: "100vh",
      }}
    >
      <h2 style={{ marginBottom: "8px" }}>Admin Settings</h2>

      <p style={{ color: "#777", marginBottom: "25px" }}>
        Manage your LUVINA store information and admin account.
      </p>

      {/* Store Settings Messages */}
      {message && (
        <div
          style={{
            padding: "12px",
            background: "#d4edda",
            color: "#155724",
            borderRadius: "8px",
            marginBottom: "20px",
          }}
        >
          {message}
        </div>
      )}

      {error && (
        <div
          style={{
            padding: "12px",
            background: "#f8d7da",
            color: "#721c24",
            borderRadius: "8px",
            marginBottom: "20px",
          }}
        >
          {error}
        </div>
      )}

      {/* STORE SETTINGS FORM */}
      <form onSubmit={handleSubmit}>
        <div style={sectionStyle}>
          <h3>Store Information</h3>

          {renderInput("Store Name", "store_name")}
          {renderInput("Store Email", "store_email", "email")}
          {renderInput("Store Phone", "store_phone")}
          {renderInput("Store Logo Path", "store_logo")}

          <div style={fieldStyle}>
            <label style={{ fontWeight: "600" }}>
              Store Address
            </label>

            <textarea
              name="store_address"
              value={settings.store_address}
              onChange={handleChange}
              rows="3"
              style={inputStyle}
              placeholder="Enter store address"
            />
          </div>
        </div>

        {/* WhatsApp Settings */}
        <div style={sectionStyle}>
          <h3>WhatsApp Settings</h3>

          {renderInput(
            "Teddy & Gift WhatsApp Number",
            "teddy_gift_whatsapp"
          )}

          {renderInput(
            "Graduation Teddy WhatsApp Number",
            "graduation_whatsapp"
          )}
        </div>

        {/* Social Media */}
        <div style={sectionStyle}>
          <h3>Social Media Links</h3>

          {renderInput("Facebook URL", "facebook_url", "url")}
          {renderInput("Instagram URL", "instagram_url", "url")}
          {renderInput("TikTok URL", "tiktok_url", "url")}
        </div>

        {/* Store Configuration */}
        <div style={sectionStyle}>
          <h3>Store Configuration</h3>

          <div style={fieldStyle}>
            <label style={{ fontWeight: "600" }}>
              Currency
            </label>

            <select
              name="currency"
              value={settings.currency}
              onChange={handleChange}
              style={inputStyle}
            >
              <option value="LKR">
                Sri Lankan Rupees (LKR)
              </option>
              <option value="USD">
                US Dollars (USD)
              </option>
            </select>
          </div>

          <div style={fieldStyle}>
            <label style={{ fontWeight: "600" }}>
              Delivery Information
            </label>

            <textarea
              name="delivery_information"
              value={settings.delivery_information}
              onChange={handleChange}
              rows="4"
              style={inputStyle}
              placeholder="Enter delivery information"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          style={{
            background: "#e889a8",
            color: "#fff",
            border: "none",
            padding: "14px 30px",
            borderRadius: "8px",
            fontSize: "15px",
            fontWeight: "600",
            cursor: saving ? "not-allowed" : "pointer",
            opacity: saving ? 0.7 : 1,
          }}
        >
          {saving ? "Saving..." : "Save Store Settings"}
        </button>
      </form>

      {/* ADMIN LOGIN DETAILS */}
      <div style={{ ...sectionStyle, marginTop: "35px" }}>
        <h3>Admin Login Details</h3>

        <p style={{ color: "#777", fontSize: "14px" }}>
          Change the email address or password used to log in
          to your admin account.
        </p>

        {loginMessage && (
          <div
            style={{
              padding: "12px",
              background: "#d4edda",
              color: "#155724",
              borderRadius: "8px",
              marginBottom: "18px",
            }}
          >
            {loginMessage}
          </div>
        )}

        {loginError && (
          <div
            style={{
              padding: "12px",
              background: "#f8d7da",
              color: "#721c24",
              borderRadius: "8px",
              marginBottom: "18px",
            }}
          >
            {loginError}
          </div>
        )}

        <form onSubmit={handleLoginSubmit}>
          <div style={fieldStyle}>
            <label style={{ fontWeight: "600", fontSize: "14px" }}>
              Current Password *
            </label>

            <input
              type="password"
              name="current_password"
              value={loginDetails.current_password}
              onChange={handleLoginChange}
              style={inputStyle}
              placeholder="Enter your current password"
              autoComplete="current-password"
              required
            />
          </div>

          <div style={fieldStyle}>
            <label style={{ fontWeight: "600", fontSize: "14px" }}>
              New Admin Email
            </label>

            <input
              type="email"
              name="new_email"
              value={loginDetails.new_email}
              onChange={handleLoginChange}
              style={inputStyle}
              placeholder="Enter new admin email"
              autoComplete="email"
            />
          </div>

          <div style={fieldStyle}>
            <label style={{ fontWeight: "600", fontSize: "14px" }}>
              New Password
            </label>

            <input
              type="password"
              name="new_password"
              value={loginDetails.new_password}
              onChange={handleLoginChange}
              style={inputStyle}
              placeholder="Enter new password (minimum 8 characters)"
              autoComplete="new-password"
              minLength="8"
            />
          </div>

          <div style={fieldStyle}>
            <label style={{ fontWeight: "600", fontSize: "14px" }}>
              Confirm New Password
            </label>

            <input
              type="password"
              name="new_password_confirmation"
              value={loginDetails.new_password_confirmation}
              onChange={handleLoginChange}
              style={inputStyle}
              placeholder="Confirm your new password"
              autoComplete="new-password"
            />
          </div>

          <button
            type="submit"
            disabled={loginSaving}
            style={{
              background: "#333",
              color: "#fff",
              border: "none",
              padding: "14px 30px",
              borderRadius: "8px",
              fontSize: "15px",
              fontWeight: "600",
              cursor: loginSaving ? "not-allowed" : "pointer",
              opacity: loginSaving ? 0.7 : 1,
            }}
          >
            {loginSaving
              ? "Updating..."
              : "Update Admin Login Details"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default AdminSettings;
