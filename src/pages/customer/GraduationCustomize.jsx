
import { useState } from "react";
import api from "../../services/api";
import GraduationTeddy from "./GraduationTeddy";

function GraduationCustomize() {
  const initialForm = {
    customer_name: "",
    email: "",
    phone: "",
    teddy_type: "Graduation Teddy",
    color: "Brown",
    size: "Medium",
    teddy_name: "",
    university: "",
    garland_color: "",
    scroll_or_book: "Scroll",
    message: "",
    requirements: "",
  };

  const [form, setForm] = useState(initialForm);

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setSuccess("");
    setError("");

    try {
      

      const response = await api.post(
  "/graduation-customizes",
  form
);

      setSuccess(
        response.data?.message ||
        "Your customization request was submitted successfully!"
      );

      setForm({ ...initialForm });

    } catch (err) {
      console.error("Customization Error:", err);

      if (err.response?.data?.errors) {
        const validationErrors = Object.values(
          err.response.data.errors
        ).flat();

        setError(validationErrors.join(" "));
      } else {
        setError(
          err.response?.data?.message ||
          "Unable to submit your request. Please try again."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="customize-page">

      <div className="customize-heading">
      </div>

      <form
        className="customize-form"
        onSubmit={handleSubmit}
      >

        <h2>Graduation Teddy Customization 🎓</h2>

        <p>
          Customize your own special graduation teddy bear.
        </p>

        {/* CUSTOMER DETAILS */}

        <h3>Customer Details</h3>

        <label>Full Name</label>
        <input
          type="text"
          name="customer_name"
          value={form.customer_name}
          onChange={handleChange}
          placeholder="Enter your full name"
          required
        />

        <label>Email Address</label>
        <input
          type="email"
          name="email"
          value={form.email}
          onChange={handleChange}
          placeholder="Enter your email"
        />

        <label>Phone Number</label>
        <input
          type="tel"
          name="phone"
          value={form.phone}
          onChange={handleChange}
          placeholder="Enter your phone number"
        />

        {/* TEDDY DETAILS */}

        <h3>Teddy Details</h3>

        <label>Teddy Type</label>
        <select
          name="teddy_type"
          value={form.teddy_type}
          onChange={handleChange}
        >
          <option>Graduation Teddy</option>
          <option>Classic Teddy Bear</option>
          <option>Love Teddy</option>
          <option>Mini Teddy</option>
        </select>

        <label>Choose Colour</label>
        <select
          name="color"
          value={form.color}
          onChange={handleChange}
        >
          <option>Brown</option>
          <option>White</option>
          <option>Pink</option>
          <option>Black</option>
          <option>Blue</option>
          <option>Cream</option>
        </select>

        <label>Choose Size</label>
        <select
          name="size"
          value={form.size}
          onChange={handleChange}
        >
          <option>Small</option>
          <option>Medium</option>
          <option>Large</option>
        </select>

        <label>Customize Name for Teddy</label>
        <input
          type="text"
          name="teddy_name"
          value={form.teddy_name}
          onChange={handleChange}
          placeholder="Enter a name"
          required
        />

        {/* GRADUATION DETAILS */}

        <h3>Graduation Details</h3>

        <label>University / Institute / Campus / College</label>
        <input
          type="text"
          name="university"
          value={form.university}
          onChange={handleChange}
          placeholder="Enter university or institute name"
        />

        <label>Garland Colour</label>
        <input
          type="text"
          name="garland_color"
          value={form.garland_color}
          onChange={handleChange}
          placeholder="Enter garland colour"
        />

        <label>Scroll or Book</label>
        <select
          name="scroll_or_book"
          value={form.scroll_or_book}
          onChange={handleChange}
        >
          <option>Scroll</option>
          <option>Book</option>
        </select>

        {/* ADDITIONAL DETAILS */}

        <h3>Additional Details</h3>

        <label>Special Message</label>
        <textarea
          name="message"
          value={form.message}
          onChange={handleChange}
          rows="3"
          placeholder="e.g. Congratulations!"
        />

        <label>Additional Requirements</label>
        <textarea
          name="requirements"
          value={form.requirements}
          onChange={handleChange}
          rows="4"
          placeholder="Tell us how you want your teddy..."
        />

        {/* SUCCESS MESSAGE */}

        {success && (
          <div className="success-message">
            {success}
          </div>
        )}

        {/* ERROR MESSAGE */}

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        <button type="submit" disabled={loading}>
          {loading
            ? "Submitting..."
            : "Submit Customization Request"}
        </button>

      </form>

    </div>
  );
}

export default GraduationCustomize;
