
import { useEffect, useState } from "react";
import api from "../../services/api";
import ProductCard from "../../components/ProductCard";

function GiftItems() {
  const [products, setProducts] = useState([]);
  const [selectedDesigns, setSelectedDesigns] = useState([]);
  const [selectedSizes, setSelectedSizes] = useState([]);
  const [selectedColors, setSelectedColors] = useState([]);
  const [selectedPrice, setSelectedPrice] = useState("All");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // AVAILABLE COLORS
  const availableColors = [
    { name: "Red", code: "#E74C3C" },
    { name: "Pink", code: "#F4A6C1" },
    { name: "White", code: "#FFFFFF" },
    { name: "Yellow", code: "#F1C40F" },
    { name: "Purple", code: "#9B59B6" },
    { name: "Blue", code: "#5B9BD5" },
    { name: "Orange", code: "#E67E22" },
    { name: "Cream", code: "#F5E6C8" },
    { name: "Green", code: "#2ECC71" },
  ];

  // FETCH GIFT ITEMS FROM DATABASE
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError("");

        let allProducts = [];
        let page = 1;
        let lastPage = 1;

        do {
          const response = await api.get("/products", {
            params: {
              category: "gift-items",
              page,
            },
          });

          const result = response.data?.data;

          const pageProducts = Array.isArray(result?.data)
            ? result.data
            : Array.isArray(result)
              ? result
              : [];

          allProducts = [...allProducts, ...pageProducts];

          lastPage = Number(result?.last_page || 1);
          page++;
        } while (page <= lastPage);

        setProducts(allProducts);
      } catch (err) {
        console.error("Gift Items Error:", err);
        setError("Unable to load Gift Items.");
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  // TOGGLE FILTER
  const toggleFilter = (value, selected, setSelected) => {
    if (selected.includes(value)) {
      setSelected(selected.filter((item) => item !== value));
    } else {
      setSelected([...selected, value]);
    }
  };

  // GET PRODUCT COLORS SAFELY
  const getProductColors = (colors) => {
    if (Array.isArray(colors)) {
      return colors;
    }

    if (typeof colors === "string") {
      try {
        const parsedColors = JSON.parse(colors);
        return Array.isArray(parsedColors) ? parsedColors : [];
      } catch {
        return [];
      }
    }

    return [];
  };

  // FILTER PRODUCTS
  const filteredProducts = products.filter((product) => {
    // DESIGN FILTER
    const designMatch =
      selectedDesigns.length === 0 ||
      selectedDesigns.some((design) =>
        product.name?.toLowerCase().includes(design.toLowerCase())
      );

    // SIZE FILTER
    const productSizes = Array.isArray(product.sizes)
      ? product.sizes
      : [];

    const sizeMatch =
      selectedSizes.length === 0 ||
      selectedSizes.some((size) =>
        productSizes.some(
          (productSize) =>
            String(productSize).trim().toLowerCase() ===
            size.toLowerCase()
        )
      );

    // COLOR FILTER
    const productColors = getProductColors(product.colors);

    const colorMatch =
      selectedColors.length === 0 ||
      selectedColors.some((color) =>
        productColors.some(
          (productColor) =>
            String(productColor).trim().toLowerCase() ===
            color.toLowerCase()
        )
      );

    // PRICE FILTER
    const price = Number(product.price || 0);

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

  // CLEAR ALL FILTERS
  const clearFilters = () => {
    setSelectedDesigns([]);
    setSelectedSizes([]);
    setSelectedColors([]);
    setSelectedPrice("All");
  };

  return (
    <div className="teddy-page">
      <div className="teddy-shop-layout">

        {/* FILTER SIDEBAR */}
        <aside className="teddy-sidebar">

          <div className="filter-heading">
            <h2>Filters</h2>
            <button onClick={clearFilters}>Clear All</button>
          </div>

          {/* DESIGN FILTER */}
          <div className="filter-section">
            <h3>Design</h3>

            {["Magic", "Lamp", "Star", "Flowers"].map((design) => (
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
                <span>{design}</span>
              </label>
            ))}
          </div>

          {/* SIZE FILTER */}
          <div className="filter-section">
            <h3>Size</h3>

            {["Small", "Medium", "Large"].map((size) => (
              <label className="filter-option" key={size}>
                <input
                  type="checkbox"
                  checked={selectedSizes.includes(size)}
                  onChange={() =>
                    toggleFilter(
                      size,
                      selectedSizes,
                      setSelectedSizes
                    )
                  }
                />
                <span>{size}</span>
              </label>
            ))}
          </div>

          {/* COLOR FILTER */}
          <div className="filter-section">
            <h3>Color</h3>

            {availableColors.map((color) => (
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
                  style={{
                    backgroundColor: color.code,
                    border:
                      color.name === "White"
                        ? "1px solid #ccc"
                        : "none",
                  }}
                />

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
                  name="giftPriceLevel"
                  checked={selectedPrice === price.name}
                  onChange={() => setSelectedPrice(price.name)}
                />
                <span>{price.label}</span>
              </label>
            ))}
          </div>

        </aside>

        {/* PRODUCTS AREA */}
        <main className="teddy-products-area">

          <div className="teddy-results-heading">
            <div>
              <h2>🎁 Gift Items</h2>

              <p>
                {loading
                  ? "Loading..."
                  : `${filteredProducts.length} products found`}
              </p>
            </div>
          </div>

          {loading && <h3>Loading Gift Items... 🎁</h3>}

          {!loading && error && (
            <div className="empty-message">
              <h3>{error}</h3>
            </div>
          )}

          {!loading && !error && (
            <>
              <div className="teddy-products">
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                  />
                ))}
              </div>

              {filteredProducts.length === 0 && (
                <div className="empty-message">
                  <h3>No Gift Items Found 🎁</h3>
                  <p>Try changing your filters.</p>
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

export default GiftItems;
