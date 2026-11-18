
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../../services/api";
import "./AdminProducts.css";

function AdminProducts() {
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, []);

  // Load products

const fetchProducts = async () => {
  try {
    setLoading(true);
    setError("");

    const response = await api.get("/admin/products");

    // Check actual API response
    console.log("FULL API RESPONSE:", response.data);

    // Support both paginate() and get()
    const responseData = response.data.data;

    const data = Array.isArray(responseData)
      ? responseData
      : responseData?.data || [];

    console.log("TOTAL PRODUCTS LOADED:", data.length);
    console.log("PRODUCT LIST:", data);

    setProducts(data);

  } catch (err) {
    console.error("Products loading failed:", err);

    setError(
      err.response?.data?.message ||
      "Unable to load products."
    );
  } finally {
    setLoading(false);
  }
};


  // Load categories
  const fetchCategories = async () => {
    try {
      const response = await api.get("/categories");

      const data =
        response.data.categories ||
        response.data.data ||
        response.data;

      setCategories(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Categories loading failed:", err);
    }
  };

  // Delete product
  const handleDelete = async (id, name) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${name}"?`
    );

    if (!confirmed) return;

    try {
      await api.delete(`/admin/products/${id}`);

      setProducts((previous) =>
        previous.filter((product) => product.id !== id)
      );

      alert("Product deleted successfully.");
    } catch (err) {
      console.error("Product deletion failed:", err);

      alert(
        err.response?.data?.message ||
        "Unable to delete product."
      );
    }
  };

  // Price formatting
  const formatPrice = (price) => {
    return `Rs. ${Number(price || 0).toLocaleString("en-LK")}`;
  };

  // Category name
  const getCategoryName = (product) => {
    return (
      product.category?.name ||
      categories.find(
        (category) => category.id === product.category_id
      )?.name ||
      "Uncategorized"
    );
  };

  // Search and category filtering
  const filteredProducts = products.filter((product) => {
    const productName = (product.name || "").toLowerCase();
    const searchValue = search.toLowerCase();

    const matchesSearch =
      productName.includes(searchValue) ||
      String(product.id).includes(searchValue);

    const matchesCategory =
      categoryFilter === "all" ||
      String(product.category_id) === categoryFilter;

    return matchesSearch && matchesCategory;
  });

  // Statistics
  const totalProducts = products.length;

  const inStockProducts = products.filter(
    (product) => Number(product.stock) > 0
  ).length;

  const outOfStockProducts = products.filter(
    (product) => Number(product.stock) <= 0
  ).length;

  return (
    <div className="admin-products-page">

      {/* Page Header */}
      <div className="admin-products-header">
        <div>
          <span className="admin-page-label">TEDDYLOVE STORE</span>
          <h1>Products Management 🧸</h1>
          <p>Manage your store products, prices and stock.</p>
        </div>

        <button
          className="add-product-btn"
          onClick={() => navigate("/admin/products/add")}
        >
          + Add New Product
        </button>
      </div>

      {/* Statistics */}
      <div className="product-stats">

        <div className="product-stat-card">
          <div className="product-stat-icon">📦</div>
          <div>
            <span>Total Products</span>
            <h2>{totalProducts}</h2>
          </div>
        </div>

        <div className="product-stat-card">
          <div className="product-stat-icon">✅</div>
          <div>
            <span>In Stock</span>
            <h2>{inStockProducts}</h2>
          </div>
        </div>

        <div className="product-stat-card">
          <div className="product-stat-icon">⚠️</div>
          <div>
            <span>Out of Stock</span>
            <h2>{outOfStockProducts}</h2>
          </div>
        </div>

      </div>

      {/* Products Section */}
      <div className="admin-products-card">

        <div className="products-toolbar">
          <div>
            <h2>All Products</h2>
            <p>{filteredProducts.length} products found</p>
          </div>

          <button
            className="refresh-products-btn"
            onClick={fetchProducts}
          >
            ↻ Refresh
          </button>
        </div>

        {/* Search and Filter */}
        <div className="products-filters">

          <div className="product-search-box">
            <span>🔍</span>
            <input
              type="text"
              placeholder="Search products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="all">All Categories</option>

            {categories.map((category) => (
              <option
                key={category.id}
                value={String(category.id)}
              >
                {category.name}
              </option>
            ))}
          </select>

        </div>

        {/* Loading */}
        {loading ? (
          <div className="products-message">
            <span className="products-loader"></span>
            <p>Loading products...</p>
          </div>
        ) : error ? (
          <div className="products-message products-error">
            <p>{error}</p>
            <button onClick={fetchProducts}>Try Again</button>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="products-message">
            <span>🧸</span>
            <h3>No Products Found</h3>
            <p>Try another search or add a new product.</p>
          </div>
        ) : (

          /* Products Table */
          <div className="products-table-wrapper">
            <table className="admin-products-table">

              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                   <th>Size</th>
                  <th>Rating</th>
                    <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredProducts.map((product) => (

                  <tr key={product.id}>

                    <td>
                      <div className="admin-product-info">

                        <img
  src={
    product.image || product.product_image
      ? (product.image || product.product_image).startsWith("http")
        ? product.image || product.product_image
        : `http://127.0.0.1:8000/storage/${(product.image || product.product_image)
            .replace(/^\/+/, "")
            .replace(/^storage\//, "")}`
      : "/images/teddy-placeholder.jpg"
  }
  alt={product.name}
  onError={(e) => {
    e.currentTarget.onerror = null;
    e.currentTarget.src = "/images/teddy-placeholder.jpg";
  }}
/>






                        <div>
                          <strong>{product.name}</strong>
                          <small>Product #{product.id}</small>
                        </div>

                      </div>
                    </td>

                    <td>
                      <span className="product-category-label">
                        {getCategoryName(product)}
                      </span>
                    </td>

                    <td>
                      <div className="product-price-info">
                        <strong>
                          {formatPrice(product.price)}
                        </strong>

                        {Number(product.old_price) > Number(product.price) && (
                          <small>
                            {formatPrice(product.old_price)}
                          </small>
                        )}
                      </div>
                    </td>

                    <td>
                      <span
                        className={
                          Number(product.stock) > 0
                            ? "product-stock available"
                            : "product-stock unavailable"
                        }
                      >
                        {Number(product.stock) > 0
                          ? `${product.stock} Available`
                          : "Out of Stock"}
                      </span>
                    </td>


<td>
  <div className="product-sizes">
    {Array.isArray(product.sizes) && product.sizes.length > 0 ? (
      product.sizes.map((size) => (
        <span key={size} className="product-size-badge">
          {size}
        </span>
      ))
    ) : (
      <span className="no-size">Not Set</span>
    )}
  </div>
</td>



                    <td>
                      <span className="product-rating">
                        ⭐ {Number(product.rating || 0).toFixed(1)}
                      </span>
                    </td>

                    <td>
                      <div className="product-action-buttons">

                        <button
                          className="product-view-btn"
                          title="View Product"
                          onClick={() =>
                            navigate(`/product/${product.slug || product.id}`)
                          }
                        >
                          👁
                        </button>

                        

<button
    className="product-edit-btn"
    title="Edit Product"
    onClick={() =>
        navigate(`/admin/products/update/${product.id}`)
    }
>
    ✏️
</button>

                        <button
                          className="product-delete-btn"
                          title="Delete Product"
                          onClick={() =>
                            handleDelete(product.id, product.name)
                          }
                        >
                          🗑
                        </button>

                      </div>
                    </td>

                  </tr>

                ))}
              </tbody>

            </table>
          </div>
        )}

      </div>
    </div>
  );
}

export default AdminProducts;
