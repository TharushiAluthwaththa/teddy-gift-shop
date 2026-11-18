
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";

function Teddy() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedDesigns, setSelectedDesigns] = useState([]);
  const [selectedSizes, setSelectedSizes] = useState([]);
  const [selectedColors, setSelectedColors] = useState([]);
  const [selectedPrice, setSelectedPrice] = useState("All");

  // Load Teddy Bear products from Laravel API
  useEffect(() => {
    const fetchTeddyProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("/products", {
          params: {
            category: "teddy-bears",
          },
        });

        const result = response.data?.data;

        const productList = Array.isArray(result)
          ? result
          : result?.data || [];

        setProducts(productList);
      } catch (err) {
        console.error("Teddy products error:", err);
        setError("Unable to load Teddy Bear products.");
      } finally {
        setLoading(false);
      }
    };

    fetchTeddyProducts();
  }, []);

  const toggleFilter = (value, selected, setSelected) => {
    if (selected.includes(value)) {
      setSelected(selected.filter((item) => item !== value));
    } else {
      setSelected([...selected, value]);
    }
  };

  // Convert Laravel image path into image URL
  const getImageUrl = (image) => {
    if (!image) {
      return "https://placehold.co/400x400?text=Teddy+Bear";
    }

    if (image.startsWith("http")) {
      return image;
    }

    const cleanImage = image.replace(/^\/+/, "");

    if (cleanImage.startsWith("storage/")) {
      return `http://127.0.0.1:8000/${cleanImage}`;
    }

    return `http://127.0.0.1:8000/storage/${cleanImage}`;
  };

  // Apply filters
  const filteredProducts = products.filter((product) => {
    const designMatch =
      selectedDesigns.length === 0 ||
      selectedDesigns.some((design) =>
        product.name?.toLowerCase().includes(design.toLowerCase())
      );

    const productSizes = product.sizes || [];
    const productColors = product.colors || [];

    const sizeMatch =
      selectedSizes.length === 0 ||
      selectedSizes.some((size) => productSizes.includes(size));

    const colorMatch =
      selectedColors.length === 0 ||
      selectedColors.some((color) => productColors.includes(color));

    const price = Number(product.price);

    let priceMatch = true;

    if (selectedPrice === "Budget") {
      priceMatch = price < 3000;
    } else if (selectedPrice === "Medium") {
      priceMatch = price >= 3000 && price <= 5000;
    } else if (selectedPrice === "Premium") {
      priceMatch = price > 5000;
    }

    return designMatch && sizeMatch && colorMatch && priceMatch;
  });

  const clearFilters = () => {
    setSelectedDesigns([]);
    setSelectedSizes([]);
    setSelectedColors([]);
    setSelectedPrice("All");
  };

  return (
    <div className="teddy-page">

      <div className="teddy-shop-layout">

        {/* LEFT SIDEBAR */}
        <aside className="teddy-sidebar">

          <div className="filter-heading">
            <h2>Filters</h2>
            <button onClick={clearFilters}>Clear All</button>
          </div>

          {/* DESIGN FILTER */}
          <div className="filter-section">
            <h3>Design</h3>

            {["Classic", "Love", "Angel", "Mini"].map((design) => (
              <label className="filter-option" key={design}>
                <input
                  type="checkbox"
                  checked={selectedDesigns.includes(design)}
                  onChange={() =>
                    toggleFilter(
                      design,
                      selectedDesigns,
                      setSelectedDesigns
                    )
                  }
                />
                <span>{design} Teddy</span>
              </label>
            ))}
          </div>

          {/* SIZE FILTER */}
          <div className="filter-section">
            <h3>Size</h3>

            {["Small - 8'  ", "Medium - 10' ", "Large - 12' "].map((size) => (
              <label className="filter-option" key={size}>
                <input
                  type="checkbox"
                  checked={selectedSizes.includes(size)}
                  onChange={() =>
                    toggleFilter(size, selectedSizes, setSelectedSizes)
                  }
                />
                <span>{size}</span>
              </label>
            ))}
          </div>

          {/* COLOR FILTER */}
          <div className="filter-section">
            <h3>Color</h3>

            {[
              { name: "Brown", code: "#8B5E3C" },
              { name: "Pink", code: "#F4A6C1" },
              { name: "White", code: "#FFFFFF" },
              { name: "Cream", code: "#F5E6C8" },
              { name: "Black", code: "#222222" },
            ].map((color) => (
              <label className="filter-option" key={color.name}>
                <input
                  type="checkbox"
                  checked={selectedColors.includes(color.name)}
                  onChange={() =>
                    toggleFilter(
                      color.name,
                      selectedColors,
                      setSelectedColors
                    )
                  }
                />

                <span
                  className="color-circle"
                  style={{ backgroundColor: color.code }}
                ></span>

                <span>{color.name}</span>
              </label>
            ))}
          </div>

          {/* PRICE FILTER */}
          <div className="filter-section">
            <h3>Price Level</h3>

            {[
              { name: "All", label: "All Prices" },
              { name: "Budget", label: "Budget (Under Rs. 3,000)" },
              { name: "Medium", label: "Medium (Rs. 3,000 - 5,000)" },
              { name: "Premium", label: "Premium (Above Rs. 5,000)" },
            ].map((price) => (
              <label className="filter-option" key={price.name}>
                <input
                  type="radio"
                  name="priceLevel"
                  checked={selectedPrice === price.name}
                  onChange={() => setSelectedPrice(price.name)}
                />
                <span>{price.label}</span>
              </label>
            ))}
          </div>

        </aside>

        {/* RIGHT PRODUCT AREA */}
        <main className="teddy-products-area">

          <div className="teddy-results-heading">
            <div>
              <h2>Teddy Bears</h2>
              <p>{filteredProducts.length} products found</p>
            </div>
          </div>

          {loading && <p>Loading Teddy Bears...</p>}

          {error && <p>{error}</p>}

          {!loading && !error && (
            <>
              <div className="teddy-products">

                {filteredProducts.map((product) => (
                  <div className="teddy-product-card" key={product.id}>

                    <Link to={`/product/${product.id}`}>
                      <img
                        src={getImageUrl(product.image)}
                        alt={product.name}
                        onError={(e) => {
                          e.currentTarget.src =
                            "https://placehold.co/400x400?text=Teddy+Bear";
                        }}
                      />
                    </Link>

                    <div className="teddy-product-info">

                      <h3>{product.name}</h3>

                      <p className="teddy-rating">
                        ⭐ {Number(product.rating || 0).toFixed(1)}
                      </p>

                      <div className="teddy-price">
                        <strong>
                          Rs. {Number(product.price).toLocaleString()}
                        </strong>

                        {product.old_price && (
                          <del>
                            Rs. {Number(product.old_price).toLocaleString()}
                          </del>
                        )}
                      </div>

                      <Link
                        to={`/product/${product.id}`}
                        className="teddy-view-button"
                      >
                        View Product
                      </Link>

                    </div>
                  </div>
                ))}

              </div>

              {filteredProducts.length === 0 && (
                <div className="empty-message">
                  <h3>No Teddy Bears Found 🧸</h3>
                  <p>Try changing your filters.</p>
                  <button onClick={clearFilters}>Clear Filters</button>
                </div>
              )}
            </>
          )}

        </main>
      </div>
    </div>
  );
}

export default Teddy;
