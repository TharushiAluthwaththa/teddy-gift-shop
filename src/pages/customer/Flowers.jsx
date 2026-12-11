
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";

function Flowers() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedColors, setSelectedColors] = useState([]);
  const [selectedPrice, setSelectedPrice] = useState("All");

  // Available flower colors
  const availableColors = [
    "Red",
    "Pink",
    "White",
    "Yellow",
    "Purple",
    "Blue",
    "Orange",
    "Cream",
    "Green",
  ];

  // Load Flowers products
  useEffect(() => {
    let isMounted = true;

    const fetchFlowerProducts = async () => {
      try {
        setLoading(true);
        setError("");

        let allProducts = [];
        let currentPage = 1;
        let lastPage = 1;

        do {
          const response = await api.get("/products", {
            params: { page: currentPage },
          });

          const pagination = response.data?.data;
          const pageProducts = pagination?.data || [];

          allProducts = [...allProducts, ...pageProducts];

          lastPage = pagination?.last_page || 1;
          currentPage++;
        } while (currentPage <= lastPage);

        // Filter Flowers category
        const flowerProducts = allProducts.filter(
          (product) =>
            Number(product.category_id) === 1 ||
            product.category?.slug === "flowers"
        );

        if (isMounted) {
          setProducts(flowerProducts);
        }
      } catch (err) {
        console.error("Flowers products error:", err);

        if (isMounted) {
          setError("Unable to load Flowers products.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchFlowerProducts();

    return () => {
      isMounted = false;
    };
  }, []);

  // Convert colors safely
  const getArray = (value) => {
    if (Array.isArray(value)) {
      return value
        .map((item) => String(item).trim())
        .filter(Boolean);
    }

    if (typeof value === "string") {
      const trimmed = value.trim();

      if (!trimmed) return [];

      try {
        const parsed = JSON.parse(trimmed);

        if (Array.isArray(parsed)) {
          return parsed
            .map((item) => String(item).trim())
            .filter(Boolean);
        }

        if (typeof parsed === "string") {
          return [parsed.trim()].filter(Boolean);
        }
      } catch {
        return trimmed
          .split(",")
          .map((color) => color.trim())
          .filter(Boolean);
      }
    }

    return [];
  };

  // Toggle color filter
  const toggleColor = (color) => {
    setSelectedColors((previous) =>
      previous.includes(color)
        ? previous.filter((item) => item !== color)
        : [...previous, color]
    );
  };

  // Apply color and price filters
  const filteredProducts = products.filter((product) => {
    const colors = getArray(product.colors).map((color) =>
      color.toLowerCase()
    );

    const colorMatch =
      selectedColors.length === 0 ||
      selectedColors.some((color) =>
        colors.includes(color.toLowerCase())
      );

    const price = Number(product.price);

    let priceMatch = true;

    if (selectedPrice === "Budget") {
      priceMatch = price < 3000;
    } else if (selectedPrice === "Medium") {
      priceMatch = price >= 3000 && price <= 5000;
    } else if (selectedPrice === "Premium") {
      priceMatch = price > 5000;
    }

    return colorMatch && priceMatch;
  });

  // Clear filters
  const clearFilters = () => {
    setSelectedColors([]);
    setSelectedPrice("All");
  };

  // Product image URL
  const getImageUrl = (image) => {
    if (!image) {
      return "https://placehold.co/400x400?text=Flowers";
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

  return (
    <div className="teddy-page">
      <div className="teddy-shop-layout">

        {/* LEFT SIDEBAR */}
        <aside className="teddy-sidebar">

          <div className="filter-heading">
            <h2>Filters</h2>

            <button onClick={clearFilters}>
              Clear All
            </button>
          </div>

          {/* COLOR FILTER */}
          <div className="filter-section">
            <h3>Color</h3>

            {availableColors.map((color) => (
              <label className="filter-option" key={color}>
                <input
                  type="checkbox"
                  checked={selectedColors.includes(color)}
                  onChange={() => toggleColor(color)}
                />

                <span>{color}</span>
              </label>
            ))}
          </div>

          {/* PRICE FILTER */}
          <div className="filter-section">
            <h3>Price Level</h3>

            {[
              { name: "All", label: "All Prices" },
              {
                name: "Budget",
                label: "Budget (Under Rs. 3,000)",
              },
              {
                name: "Medium",
                label: "Medium (Rs. 3,000 - 5,000)",
              },
              {
                name: "Premium",
                label: "Premium (Above Rs. 5,000)",
              },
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
              <h2>Handmade Flowers 🌸</h2>

              <p>
                {filteredProducts.length} products found
              </p>
            </div>
          </div>

          {loading && <p>Loading Flowers...</p>}

          {error && <p>{error}</p>}

          {!loading && !error && (
            <>
              <div className="teddy-products">

                {filteredProducts.map((product) => (
                  <div
                    className="teddy-product-card"
                    key={product.id}
                  >

                    <Link to={`/product/${product.id}`}>
                      <img
                        src={getImageUrl(product.image)}
                        alt={product.name}
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src =
                            "https://placehold.co/400x400?text=Flowers";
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
                          Rs.{" "}
                          {Number(product.price).toLocaleString("en-LK")}
                        </strong>

                        {product.old_price && (
                          <del>
                            Rs.{" "}
                            {Number(product.old_price).toLocaleString("en-LK")}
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
                  <h3>No Flowers Found 🌸</h3>

                  <p>
                    Try changing your color or price filters.
                  </p>

                  <button onClick={clearFilters}>
                    Clear Filters
                  </button>
                </div>
              )}
            </>
          )}

        </main>
      </div>
    </div>
  );
}

export default Flowers;
