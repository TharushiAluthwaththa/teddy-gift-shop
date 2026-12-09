
import { useEffect, useState } from "react";
import api from "../../services/api";
import "./CustomizeTeddy.css";

const WHATSAPP_NUMBER = "94704530906";

// Laravel storage image URL
const getImageUrl = (image) => {
  if (!image) return "";

  if (image.startsWith("http")) {
    return image;
  }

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

  const [products, setProducts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);

  const [productsLoading, setProductsLoading] = useState(true);
  const [productsError, setProductsError] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Load all products from Laravel API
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
            (product) => product.status === true || product.status === 1
          )
        );
      } catch (err) {
        console.error("Products loading error:", err);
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
      setSelectedProduct(null);
      setError("");
    }
  };

  // Filter products according to category IDs
  const filteredProducts = products.filter((product) => {
    const categoryId = Number(product.category_id);

    if (form.gift_type === "Teddy Bear") {
      return categoryId === 1;
    }

    if (form.gift_type === "Gift Item") {
      return categoryId === 3;
    }

    return false;
  });

  // Select product image
  const handleProductSelect = (product) => {
    setSelectedProduct(product);
    setError("");
  };

  // Submit customization
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!selectedProduct) {
      setError("Please select a Teddy or Gift image before submitting.");
      return;
    }

    setLoading(true);
    setError("");
    setSuccess("");

    const whatsappWindow = window.open("about:blank", "_blank");

    const selectedImageUrl = getImageUrl(selectedProduct.image);

    const whatsappMessage = `
🧸 *TEDDYLOVE - CUSTOMIZATION REQUEST*

👤 *CUSTOMER DETAILS*

Name: ${form.customer_name}
Email: ${form.email || "Not provided"}
Phone: ${form.phone || "Not provided"}

🎁 *SELECTED PRODUCT*

Product ID: ${selectedProduct.id}
Product Name: ${selectedProduct.name}
Category: ${selectedProduct.category?.name || form.gift_type}
Product Price: Rs. ${selectedProduct.price}

Product Image:
${selectedImageUrl}

🎀 *CUSTOMIZATION DETAILS*

Item: ${form.gift_type}

${
  form.gift_type === "Teddy Bear"
    ? `
Teddy Type: ${form.teddy_type}
Teddy Color: ${form.color}
Teddy Size: ${form.size}
Name on Teddy: ${form.teddy_name || "Not provided"}
`
    : `
Gift Details: ${form.gift_details}
`
}

💌 *ADDITIONAL DETAILS*

Special Message:
${form.message || "Not provided"}

Other Requirements:
${form.requirements || "Not provided"}

Thank you for choosing TeddyLove! 🧸
`;

    try {
      // Save customization details to Laravel database
      
// Save customization details with selected product ID
const customizationData = {
  ...form,
  product_id: selectedProduct.id,
};

const response = await api.post(
  "/customize-teddies",
  customizationData
);


      console.log("Customization Saved:", response.data);

      // Open WhatsApp after successful database save
      const whatsappURL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
        whatsappMessage
      )}`;

      if (whatsappWindow) {
        whatsappWindow.location.href = whatsappURL;
      } else {
        window.location.href = whatsappURL;
      }

      setSuccess(
        "Customization saved successfully! Please send the WhatsApp message."
      );

      setForm({ ...initialForm });
      setSelectedProduct(null);
    } catch (err) {
      console.error("Customization Error:", err);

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
            "Unable to submit. Please try again."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  // Show selected product only, or all products if nothing is selected
  const displayedProducts = selectedProduct
    ? [selectedProduct]
    : filteredProducts;

  return (
    <div className="container py-5 customize-page">

      {/* Page Heading */}
      <div className="text-center mb-5">
        <h2>Teddy & Gift Customization 🧸</h2>

        <p className="text-muted">
          Choose your favourite design and create a special gift.
        </p>
      </div>

      <div
        className="card shadow-sm border-0 mx-auto"
        style={{ maxWidth: "1000px" }}
      >
        <div className="card-body p-4 p-md-5">

          <form onSubmit={handleSubmit}>

            {/* Customer Details */}
            <h5 className="mb-3">👤 Customer Details</h5>

            <div className="row">

              <div className="col-md-6 mb-3">
                <label className="form-label">Full Name *</label>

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
                  type="tel"
                  className="form-control"
                  name="phone"
                  placeholder="Enter your phone number"
                  value={form.phone}
                  onChange={handleChange}
                />
              </div>

            </div>

            <hr className="my-4" />

            {/* Select Customization Type */}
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

            {/* Product Gallery */}
            <div className="mt-4">

              <h5 className="mb-2">
                {form.gift_type === "Teddy Bear"
                  ? "🧸 Choose Your Teddy"
                  : "🎀 Choose Your Gift"}
              </h5>

              <p className="text-muted">
                Select your favourite product image.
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
                  {displayedProducts.length === 0 ? (
                    <div className="alert alert-info">
                      No products available in this category.
                    </div>
                  ) : (
                    <div className="row g-3">

                      {displayedProducts.map((product) => (
                        <div
                          className="col-6 col-md-4 col-lg-3"
                          key={product.id}
                        >

                          <div
                            className={`customize-product-card ${
                              selectedProduct?.id === product.id
                                ? "selected"
                                : ""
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

                              {selectedProduct?.id === product.id && (
                                <div className="selected-product-badge">
                                  ✓ Selected
                                </div>
                              )}

                            </div>

                            <div className="customize-product-info">

                              <h6>{product.name}</h6>

                              <p>
                                Rs. {Number(product.price).toLocaleString(
                                  "en-LK"
                                )}
                              </p>

                              <button
                                type="button"
                                className={`select-product-btn ${
                                  selectedProduct?.id === product.id
                                    ? "active"
                                    : ""
                                }`}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleProductSelect(product);
                                }}
                              >
                                {selectedProduct?.id === product.id
                                  ? "Selected ✓"
                                  : "Select Design"}
                              </button>

                            </div>
                          </div>

                        </div>
                      ))}

                    </div>
                  )}

                  {/* Choose Another Design Button */}
                  {selectedProduct && (
                    <button
                      type="button"
                      className="btn btn-outline-secondary mt-3"
                      onClick={() => setSelectedProduct(null)}
                    >
                      ← Choose Another Design
                    </button>
                  )}
                </>
              )}

            </div>

            {/* Selected Product Preview */}
            {selectedProduct && (
              <div className="selected-product-preview mt-4">

                <h5 className="mb-3">
                  ✓ Your Selected Design
                </h5>

                <div className="d-flex align-items-center gap-3">

                  <img
                    src={getImageUrl(selectedProduct.image)}
                    alt={selectedProduct.name}
                  />

                  <div>
                    <h6>{selectedProduct.name}</h6>

                    <p className="mb-1">
                      Category: {selectedProduct.category?.name}
                    </p>

                    <p className="mb-0">
                      Price: Rs. {Number(
                        selectedProduct.price
                      ).toLocaleString("en-LK")}
                    </p>
                  </div>

                </div>

              </div>
            )}

            <hr className="my-4" />

            {/* Teddy Details */}
            {form.gift_type === "Teddy Bear" && (
              <>
                <h5 className="mb-3">🧸 Teddy Details</h5>

                <div className="row">

                  <div className="col-md-6 mb-3">
                    <label className="form-label">Teddy Type *</label>

                    <input
                      type="text"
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
                      type="text"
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
                      type="text"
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
                <h5 className="mb-3">🎀 Gift Details</h5>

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

            {/* Error */}
            {error && (
              <div
                className="alert alert-danger"
                style={{ whiteSpace: "pre-line" }}
              >
                {error}
              </div>
            )}

            {/* Success */}
            {success && (
              <div className="alert alert-success">
                {success}
              </div>
            )}

            {/* Submit */}
            <button
              className="btn btn-primary w-100 py-2"
              type="submit"
              disabled={loading || productsLoading}
            >
              {loading
                ? "Submitting..."
                : "Submit Customization"}
            </button>

          </form>

        </div>
      </div>
    </div>
  );
}

export default CustomizeTeddy;
