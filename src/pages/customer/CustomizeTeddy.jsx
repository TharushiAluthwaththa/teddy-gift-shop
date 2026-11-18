
import { useState } from "react";
import api from "../../services/api";
import "./CustomizeTeddy.css";

function CustomizeTeddy() {
  const initialForm = {
    customer_name: "",
    email: "",
    phone: "",
    gift_type: "Teddy Bear",
    teddy_type: "Birthday Teddy",
    color: "",
    size: "Medium",
    teddy_name: "",
    gift_details: "",
    message: "",
    requirements: "",
  };

  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const response = await api.post("/customize-teddies", form);

      console.log("Saved:", response.data);

      setSuccess("Your customization request was saved successfully!");
      setForm({ ...initialForm });
    } catch (err) {
      console.error(err);

      if (err.response?.data?.errors) {
        setError(
          Object.values(err.response.data.errors).flat().join("\n")
        );
      } else {
        setError(
          err.response?.data?.message ||
          "Unable to submit. Please try again."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-5">
      <div className="text-center mb-5">
        <h2>Teddy & Gift Customization 🧸</h2>
        <p className="text-muted">
          Create a special gift with your own personal touch.
        </p>
      </div>

      <div className="card shadow-sm border-0 mx-auto" style={{ maxWidth: "850px" }}>
        <div className="card-body p-4 p-md-5">

          <form onSubmit={handleSubmit}>

            {/* Customer Details */}
            <h5 className="mb-3">👤 Customer Details</h5>

            <div className="row">
              <div className="col-md-6 mb-3">
                <label className="form-label">Full Name *</label>
                <input
                  className="form-control"
                  name="customer_name"
                  placeholder="Enter your name"
                  value={form.customer_name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="col-md-6 mb-3">
                <label className="form-label">Email Address</label>
                <input
                  type="email"
                  className="form-control"
                  name="email"
                  placeholder="Enter your email"
                  value={form.email}
                  onChange={handleChange}
                />
              </div>

              <div className="col-md-6 mb-3">
                <label className="form-label">Phone Number</label>
                <input
                  className="form-control"
                  name="phone"
                  placeholder="Enter your phone number"
                  value={form.phone}
                  onChange={handleChange}
                />
              </div>
            </div>

            <hr className="my-4" />

            {/* Customization Type */}
            <h5 className="mb-3">🎁 Customization Type</h5>

            <div className="mb-3">
              <label className="form-label">Select Item *</label>
              <select
                className="form-select"
                name="gift_type"
                value={form.gift_type}
                onChange={handleChange}
                required
              >
                <option value="Teddy Bear">Teddy Bear</option>
                <option value="Gift Item">Gift Item</option>
              </select>
            </div>

            {/* Teddy Details */}
            {form.gift_type === "Teddy Bear" && (
              <>
                <h5 className="mb-3 mt-4">🧸 Teddy Details</h5>

                <div className="row">
                  <div className="col-md-6 mb-3">
                    <label className="form-label">Teddy Type *</label>
                    <input
                      className="form-control"
                      name="teddy_type"
                      placeholder="Birthday Teddy, Cute Teddy..."
                      value={form.teddy_type}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="col-md-6 mb-3">
                    <label className="form-label">Teddy Color *</label>
                    <input
                      className="form-control"
                      name="color"
                      placeholder="Brown, White, Pink..."
                      value={form.color}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="col-md-6 mb-3">
                    <label className="form-label">Teddy Size</label>
                    <select
                      className="form-select"
                      name="size"
                      value={form.size}
                      onChange={handleChange}
                    >
                      <option value="Small">Small</option>
                      <option value="Medium">Medium</option>
                      <option value="Large">Large</option>
                    </select>
                  </div>

                  <div className="col-md-6 mb-3">
                    <label className="form-label">Name on Teddy</label>
                    <input
                      className="form-control"
                      name="teddy_name"
                      placeholder="Enter a name"
                      value={form.teddy_name}
                      onChange={handleChange}
                    />
                  </div>
                </div>
              </>
            )}

            {/* Gift Details */}
            {form.gift_type === "Gift Item" && (
              <>
                <h5 className="mb-3 mt-4">🎀 Gift Details</h5>

                <textarea
                  className="form-control mb-3"
                  name="gift_details"
                  placeholder="Describe the gift you want to customize..."
                  value={form.gift_details}
                  onChange={handleChange}
                  rows="4"
                  required
                />
              </>
            )}

            <hr className="my-4" />

            {/* Additional Details */}
            <h5 className="mb-3">💌 Additional Details</h5>

            <div className="mb-3">
              <label className="form-label">Special Message</label>
              <textarea
                className="form-control"
                name="message"
                placeholder="Enter your special message..."
                value={form.message}
                onChange={handleChange}
                rows="3"
              />
            </div>

            <div className="mb-4">
              <label className="form-label">Other Requirements</label>
              <textarea
                className="form-control"
                name="requirements"
                placeholder="Any other customization requirements..."
                value={form.requirements}
                onChange={handleChange}
                rows="3"
              />
            </div>

            {error && (
              <div className="alert alert-danger">
                {error}
              </div>
            )}

            {success && (
              <div className="alert alert-success">
                {success}
              </div>
            )}

            <button
              className="btn btn-primary w-100 py-2"
              type="submit"
              disabled={loading}
            >
              {loading ? "Submitting..." : "Submit Customization"}
            </button>

          </form>
        </div>
      </div>
    </div>
  );
}

export default CustomizeTeddy;
