
import React, { useEffect, useState } from "react";
import api from "../../services/api";

function AdminSettings() {
  const [settings, setSettings] = useState({
    store_name: "TeddyLove",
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

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setSettings((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Save settings
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setMessage("");
      setError("");

      const response = await api.put("/admin/settings", settings);

      if (response.data.success) {
        setMessage(
          response.data.message || "Settings updated successfully!"
        );

        if (response.data.settings) {
          setSettings((prev) => ({
            ...prev,
            ...response.data.settings,
          }));
        }
      } else {
        setMessage("Settings saved.");
      }
    } catch (err) {
      console.error("Settings saving error:", err);

      if (err.response?.status === 422) {
        setError("Please check the entered information.");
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
      <h2 style={{ marginBottom: "8px" }}>Store Settings</h2>

      <p style={{ color: "#777", marginBottom: "25px" }}>
        Manage your TeddyLove store information and settings.
      </p>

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

      <form onSubmit={handleSubmit}>
        {/* Store Information */}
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
              <option value="LKR">Sri Lankan Rupees (LKR)</option>
              <option value="USD">US Dollars (USD)</option>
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
          {saving ? "Saving..." : "Save Settings"}
        </button>
      </form>
    </div>
  );
}

export default AdminSettings;
