
import { useEffect, useState } from "react";
import api from "../../services/api";
import "./CustomizeTeddy.css";

const WHATSAPP_NUMBER = "+94769724794";

const getImageUrl = (image) => {
  if (!image) return "";
  if (image.startsWith("http")) return image;

  const apiBase = (
    api.defaults?.baseURL || "http://127.0.0.1:8000/api"
  ).replace(/\/api\/?$/, "");

  return `${apiBase}/storage/${image.replace(/^\/+/, "")}`;
};

function CustomizeTeddy() {
  const initialForm = {
    customer_name: "",
    email: "",
    phone: "",
    gift_type: "Gift Flowers",
    flower_type: "Rose Bouquet",
    color: "Pink",
    size: "Medium",
    wrapping_style: "Premium",
    gift_details: "",
    message: "",
    requirements: "",
  };

  const [form, setForm] = useState(initialForm);

  const [products, setProducts] = useState([]);
  const [selectedProducts, setSelectedProducts] = useState([]);

  const [productsLoading, setProductsLoading] = useState(true);
  const [productsError, setProductsError] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Load all products
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setProductsLoading(true);
        setProductsError("");

        let allProducts = [];
        let currentPage = 1;
        let lastPage = 1;

        do {
          const response = await api.get("/products", {
            params: { page: currentPage },
          });

          const pagination = response.data?.data;

          if (Array.isArray(pagination)) {
            allProducts = [...allProducts, ...pagination];
            break;
          }

          const pageProducts = pagination?.data || [];
          allProducts = [...allProducts, ...pageProducts];

          lastPage = pagination?.last_page || 1;
          currentPage++;
        } while (currentPage <= lastPage);

        setProducts(
          allProducts.filter(
            (product) =>
              product.status === true ||
              product.status === 1 ||
              product.status === "1"
          )
        );
      } catch (err) {
        console.error(err);
        setProductsError("Unable to load products. Please try again.");
      } finally {
        setProductsLoading(false);
      }
    };

    fetchProducts();
  }, []);

  // Handle form changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (name === "gift_type") {
      setSelectedProducts([]);
      setError("");
      setSuccess("");
    }
  };

  // Filter products according to selected category
  const filteredProducts = products.filter((product) => {
    const categoryId = Number(product.category_id);

    if (form.gift_type === "Gift Flowers") {
      return categoryId === 1;
    }

    if (form.gift_type === "Gift Item") {
      return categoryId === 3;
    }

    return false;
  });

  // Select multiple products
  const handleProductSelect = (product) => {
    setSelectedProducts((prev) =>
      prev.some((item) => item.id === product.id)
        ? prev.filter((item) => item.id !== product.id)
        : [...prev, product]
    );

    setError("");
    setSuccess("");
  };

  // Submit customization
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (selectedProducts.length === 0) {
      setError("Please select at least one product.");
      return;
    }

    setLoading(true);
    setError("");
    setSuccess("");

    const selectedProductsText = selectedProducts
      .map(
        (product, index) =>
          `${index + 1}. ${product.name}
Product ID: ${product.id}
Price: Rs. ${product.price}
Image: ${getImageUrl(product.image)}`
      )
      .join("\n\n");

    const whatsappMessage = `
🎀 *LUVINA - CUSTOMIZATION REQUEST*

👤 *CUSTOMER DETAILS*

Name: ${form.customer_name}
Email: ${form.email || "Not provided"}
Phone: ${form.phone}

🎁 *SELECTED CATEGORY*

${form.gift_type}

🛍️ *SELECTED PRODUCTS*

${selectedProductsText}

${
  form.gift_type === "Gift Flowers"
    ? `
🌸 *FLOWER CUSTOMIZATION*

Flower Type: ${form.flower_type}
Colour: ${form.color}
Bouquet Size: ${form.size}
Wrapping Style: ${form.wrapping_style}

Additional Details:
${form.gift_details || "Not provided"}
`
    : `
🎁 *GIFT ITEM DETAILS*

${form.gift_details || "Not provided"}
`
}

💌 *SPECIAL MESSAGE*

${form.message || "Not provided"}

Other Requirements:
${form.requirements || "Not provided"}

Thank you for choosing LUVINA! 🌸
`;

    // Open WhatsApp tab before API request
    const whatsappWindow = window.open("about:blank", "_blank");

    try {
      const customizationData = {
        customer_name: form.customer_name,
        email: form.email,
        phone: form.phone,

        gift_type: form.gift_type,

        // Keep legacy fields for existing Laravel backend compatibility
        teddy_type:
          form.gift_type === "Gift Flowers"
            ? form.flower_type
            : "Gift Item",

        flowers_type:
          form.gift_type === "Gift Flowers"
            ? form.flower_type
            : "",

        color:
          form.gift_type === "Gift Flowers"
            ? form.color
            : "",

        size:
          form.gift_type === "Gift Flowers"
            ? form.size
            : "",

        teddy_name: "",

        gift_details:
          form.gift_type === "Gift Flowers"
            ? `Wrapping Style: ${form.wrapping_style}\n${form.gift_details}`
            : form.gift_details,

        message: form.message,
        requirements: form.requirements,

        // First product for old backend compatibility
        product_id: selectedProducts[0].id,

        // All selected products (Laravel must support this field)
        product_ids: selectedProducts.map((product) => product.id),
      };

      const response = await api.post(
        "/customize-teddies",
        customizationData
      );

      console.log("Customization saved:", response.data);

      const whatsappURL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
        whatsappMessage
      )}`;

      if (whatsappWindow) {
        whatsappWindow.location.href = whatsappURL;
      } else {
        window.location.href = whatsappURL;
      }

      setSuccess(
        "Your customization request has been saved! Please send your WhatsApp message."
      );

      setForm({ ...initialForm });
      setSelectedProducts([]);
    } catch (err) {
      console.error("Customization error:", err);

      if (whatsappWindow) {
        whatsappWindow.close();
      }

      if (err.response?.data?.errors) {
        setError(
          Object.values(err.response.data.errors).flat().join("\n")
        );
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
    <div className="container py-5 customize-page">

      {/* PAGE HEADING */}
      <div className="text-center mb-5">
        <h2>Customize Your Flowers & Gifts 🎀</h2>

        <p className="text-muted">
          Choose your favourite designs and create a special gift with LUVINA.
        </p>
      </div>

      <div
        className="card shadow-sm border-0 mx-auto"
        style={{ maxWidth: "1050px" }}
      >
        <div className="card-body p-4 p-md-5">

          <form onSubmit={handleSubmit}>

            {/* CUSTOMER DETAILS */}
            <h5 className="mb-3">👤 Customer Details</h5>

            <div className="row">

              <div className="col-md-6 mb-3">
                <label>Full Name *</label>
                <input
                  type="text"
                  className="form-control"
                  name="customer_name"
                  placeholder="Enter your name"
                  value={form.customer_name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="col-md-6 mb-3">
                <label>Email Address</label>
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
                <label>Phone Number *</label>
                <input
                  type="tel"
                  className="form-control"
                  name="phone"
                  placeholder="Enter your phone number"
                  value={form.phone}
                  onChange={handleChange}
                  required
                />
              </div>

            </div>

            <hr className="my-4" />

            {/* CATEGORY SELECTION */}
            <h5 className="mb-3">🎁 Choose Your Category</h5>

            <div className="mb-3">
              <label>Select Customization Type *</label>

              <select
                className="form-select"
                name="gift_type"
                value={form.gift_type}
                onChange={handleChange}
              >
                <option value="Gift Flowers">🌸 Gift Flowers</option>
                <option value="Gift Item">🎁 Gift Items</option>
              </select>
            </div>

            {/* PRODUCT GALLERY */}
            <div className="mt-4">

              <h5 className="mb-2">
                {form.gift_type === "Gift Flowers"
                  ? "🌸 Choose Your Favourite Flowers"
                  : "🎁 Choose Your Favourite Gift Items"}
              </h5>

              <p className="text-muted">
                Select as many designs as you like. Click again to remove a selection.
              </p>

              <p className="small fw-semibold" style={{ color: "#b76e79" }}>
                Selected: {selectedProducts.length} product(s)
              </p>

              {productsLoading && (
                <div className="text-center py-4">
                  Loading products...
                </div>
              )}

              {productsError && (
                <div className="alert alert-danger">
                  {productsError}
                </div>
              )}

              {!productsLoading && !productsError && (
                <>
                  {filteredProducts.length === 0 ? (
                    <div className="alert alert-info">
                      No products available in this category.
                    </div>
                  ) : (

                    <div className="row g-3 mt-2">

                      {filteredProducts.map((product) => {
                        const isSelected = selectedProducts.some(
                          (item) => item.id === product.id
                        );

                        return (
                          <div
                            className="col-6 col-md-4 col-lg-3"
                            key={product.id}
                          >

                            <div
                              className={`customize-product-card ${
                                isSelected ? "selected" : ""
                              }`}
                              onClick={() => handleProductSelect(product)}
                              role="button"
                              tabIndex={0}
                              onKeyDown={(e) => {
                                if (
                                  e.key === "Enter" ||
                                  e.key === " "
                                ) {
                                  e.preventDefault();
                                  handleProductSelect(product);
                                }
                              }}
                            >

                              <div className="customize-product-image">

                                {product.image ? (
                                  <img
                                    src={getImageUrl(product.image)}
                                    alt={product.name}
                                    onError={(e) => {
                                      e.currentTarget.style.display = "none";
                                    }}
                                  />
                                ) : (
                                  <div className="no-product-image">
                                    No Image
                                  </div>
                                )}

                                {isSelected && (
                                  <span className="selected-product-badge">
                                    ✓ Selected
                                  </span>
                                )}

                              </div>

                              <div className="customize-product-info">

                                <h6>{product.name}</h6>

                                <p>
                                  Rs. {Number(product.price).toLocaleString("en-LK")}
                                </p>

                                <button
                                  type="button"
                                  className={`select-product-btn ${
                                    isSelected ? "active" : ""
                                  }`}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleProductSelect(product);
                                  }}
                                >
                                  {isSelected ? "Remove ✓" : "Select Design"}
                                </button>

                              </div>
                            </div>

                          </div>
                        );
                      })}

                    </div>
                  )}

                  {selectedProducts.length > 0 && (
                    <button
                      type="button"
                      className="btn btn-outline-secondary mt-3"
                      onClick={() => setSelectedProducts([])}
                    >
                      Clear All Selections
                    </button>
                  )}

                </>
              )}

            </div>

            <hr className="my-4" />

            {/* FLOWER CUSTOMIZATION */}
            {form.gift_type === "Gift Flowers" && (
              <>
                <h5 className="mb-3">🌷 Flower Customization Details</h5>

                <div className="row">

                  <div className="col-md-6 mb-3">
                    <label>Flower Type *</label>
                    <select
                      className="form-select"
                      name="flower_type"
                      value={form.flower_type}
                      onChange={handleChange}
                    >
                      <option value="Rose Bouquet">Rose Bouquet</option>
                      <option value="Tulip Bouquet">Tulip Bouquet</option>
                      <option value="Sunflower Bouquet">Sunflower Bouquet</option>
                      <option value="Mixed Flowers">Mixed Flowers</option>
                      <option value="Artificial Flowers">Artificial Flowers</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  <div className="col-md-6 mb-3">
                    <label>Flower Colour *</label>
                    <select
                      className="form-select"
                      name="color"
                      value={form.color}
                      onChange={handleChange}
                    >
                      <option value="Pink">Pink</option>
                      <option value="Red">Red</option>
                      <option value="White">White</option>
                      <option value="Yellow">Yellow</option>
                      <option value="Purple">Purple</option>
                      <option value="Blue">Blue</option>
                      <option value="Mixed Colours">Mixed Colours</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  <div className="col-md-6 mb-3">
                    <label>Bouquet Size *</label>
                    <select
                      className="form-select"
                      name="size"
                      value={form.size}
                      onChange={handleChange}
                    >
                      <option value="Small">Small</option>
                      <option value="Medium">Medium</option>
                      <option value="Large">Large</option>
                      <option value="Extra Large">Extra Large</option>
                    </select>
                  </div>

                  <div className="col-md-6 mb-3">
                    <label>Wrapping Style *</label>
                    <select
                      className="form-select"
                      name="wrapping_style"
                      value={form.wrapping_style}
                      onChange={handleChange}
                    >
                      <option value="Premium">Premium Wrapping</option>
                      <option value="Korean Style">Korean Style</option>
                      <option value="Simple">Simple Wrapping</option>
                      <option value="Transparent">Transparent Wrapping</option>
                      <option value="No Wrapping">No Wrapping</option>
                    </select>
                  </div>

                </div>
              </>
            )}

            {/* GIFT ITEM DETAILS */}
            {form.gift_type === "Gift Item" && (
              <>
                <h5 className="mb-3">🎀 Gift Item Customization Details</h5>

                <div className="mb-3">
                  <label>Describe Your Gift Customization *</label>

                  <textarea
                    className="form-control"
                    name="gift_details"
                    rows="4"
                    placeholder="Describe how you want to customize your gift item..."
                    value={form.gift_details}
                    onChange={handleChange}
                    required
                  />
                </div>
              </>
            )}

            {/* ADDITIONAL DETAILS */}
            <hr className="my-4" />

            <h5 className="mb-3">💌 Additional Details</h5>

            <div className="mb-3">
              <label>Additional Details</label>

              <textarea
                className="form-control"
                name="gift_details"
                rows="3"
                placeholder="Any additional information..."
                value={form.gift_type === "Gift Flowers" ? form.gift_details : ""}
                onChange={handleChange}
                disabled={form.gift_type === "Gift Item"}
              />
            </div>

            <div className="mb-3">
              <label>Special Message</label>

              <textarea
                className="form-control"
                name="message"
                rows="3"
                placeholder="Write your special message..."
                value={form.message}
                onChange={handleChange}
              />
            </div>

            <div className="mb-4">
              <label>Other Requirements</label>

              <textarea
                className="form-control"
                name="requirements"
                rows="3"
                placeholder="Any other requirements..."
                value={form.requirements}
                onChange={handleChange}
              />
            </div>

            {/* ERROR */}
            {error && (
              <div
                className="alert alert-danger"
                style={{ whiteSpace: "pre-line" }}
              >
                {error}
              </div>
            )}

            {/* SUCCESS */}
            {success && (
              <div className="alert alert-success">
                {success}
              </div>
            )}

            {/* SUBMIT */}
            <button
              type="submit"
              className="btn btn-primary w-100 py-2"
              disabled={loading || productsLoading}
            >
              {loading
                ? "Submitting..."
                : "Submit Customization 🎀"}
            </button>

          </form>

        </div>
      </div>
    </div>
  );
}

export default CustomizeTeddy;
