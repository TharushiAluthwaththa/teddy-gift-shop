/**** *
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import api from "../../services/api";
import ProductCard from "../../components/ProductCard";

function Shop() {
  const [searchParams] = useSearchParams();

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState(
    searchParams.get("category") || "All"
  );
  const [sort, setSort] = useState("default");

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load categories
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await api.get("/categories");

        const categoryList = response.data?.data || [];

        setCategories(categoryList);
      } catch (err) {
        console.error("Categories Error:", err);
      }
    };

    fetchCategories();
  }, []);

  // Find selected category
  const selectedCategory = categories.find(
    (item) =>
      item.name === category ||
      item.slug === category
  );

  // Load products from Laravel
  useEffect(() => {
    let isMounted = true;

    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const params = {};

        if (search.trim()) {
          params.search = search.trim();
        }

        if (category !== "All") {
          params.category = selectedCategory
            ? selectedCategory.slug
            : category;
        }

        if (sort === "low") {
          params.sort = "price_low";
        } else if (sort === "high") {
          params.sort = "price_high";
        }

        let allProducts = [];
        let currentPage = 1;
        let lastPage = 1;

        do {
          const response = await api.get("/products", {
            params: {
              ...params,
              page: currentPage,
            },
          });

          const pagination = response.data?.data;

          const pageProducts = Array.isArray(pagination?.data)
            ? pagination.data
            : Array.isArray(pagination)
              ? pagination
              : [];

          allProducts = [...allProducts, ...pageProducts];

          lastPage = pagination?.last_page || 1;
          currentPage++;
        } while (currentPage <= lastPage);

        // Sort by product name
        if (sort === "name") {
          allProducts.sort((a, b) =>
            (a.name || "").localeCompare(b.name || "")
          );
        }

        if (isMounted) {
          setProducts(allProducts);
        }
      } catch (err) {
        console.error("Shop Products Error:", err);

        if (isMounted) {
          setError(
            err.response?.data?.message ||
            "Unable to load products. Please try again."
          );

          setProducts([]);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchProducts();

    return () => {
      isMounted = false;
    };
  }, [search, category, selectedCategory?.slug, sort]);

  // Clear all filters
  const clearFilters = () => {
    setSearch("");
    setCategory("All");
    setSort("default");
  };

  return (
    <div className="shop-page">

     
      <section className="page-banner">
        <span>OUR COLLECTION</span>

        <h1>Shop Our Products 🧸</h1>

        <p>
          Find something lovely for someone special.
        </p>
      </section>

      <section className="shop-container">

        
        <div className="shop-topbar">

          <div className="shop-search">
            <span>🔍</span>

            <input
              type="text"
              placeholder="Search teddy bears and gifts..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
          >
            <option value="default">Sort: Default</option>
            <option value="low">Price: Low to High</option>
            <option value="high">Price: High to Low</option>
            <option value="name">Name: A to Z</option>
          </select>

        </div>

       
        <div className="shop-categories">

          <button
            type="button"
            className={category === "All" ? "filter-active" : ""}
            onClick={() => setCategory("All")}
          >
            All
          </button>

          {categories.map((item) => (
            <button
              type="button"
              key={item.id}
              className={
                category === item.name || category === item.slug
                  ? "filter-active"
                  : ""
              }
              onClick={() => setCategory(item.slug)}
            >
              {item.name}
            </button>
          ))}

        </div>

        
        <div className="shop-results">
          <p>
            Showing <strong>{loading ? "..." : products.length}</strong> products
          </p>
        </div>

      
        {loading && (
          <div className="empty-products">
            <h2>Loading Products... 🧸</h2>
          </div>
        )}

        
        {!loading && error && (
          <div className="empty-products">
            <h2>Something Went Wrong</h2>
            <p>{error}</p>

            <button
              type="button"
              onClick={clearFilters}
            >
              Clear Filters
            </button>
          </div>
        )}

       
        {!loading && !error && products.length > 0 && (
          <div className="product-grid">

            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
              />
            ))}

          </div>
        )}

       
        {!loading && !error && products.length === 0 && (
          <div className="empty-products">

            <span>🧸</span>

            <h2>No Products Found</h2>

            <p>
              Try another search or category.
            </p>

            <button
              type="button"
              onClick={clearFilters}
            >
              Clear Filters
            </button>

          </div>
        )}

      </section>
    </div>
  );
}

export default Shop;

***************************************** */

import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

import api from "../../services/api";
import ProductCard from "../../components/ProductCard";

function Shop() {
  const [searchParams] = useSearchParams();

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState(
    searchParams.get("category") || "All"
  );
  const [sort, setSort] = useState("default");

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // --------------------------------
  // FETCH CATEGORIES
  // --------------------------------
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await api.get("/categories");

        const categoryList = response.data?.data;

        setCategories(
          Array.isArray(categoryList) ? categoryList : []
        );
      } catch (err) {
        console.error("Category Error:", err);
      }
    };

    fetchCategories();
  }, []);

  // --------------------------------
  // UPDATE CATEGORY FROM URL
  // --------------------------------
  useEffect(() => {
    const urlCategory = searchParams.get("category");

    setCategory(urlCategory || "All");
  }, [searchParams]);

  // --------------------------------
  // FETCH PRODUCTS
  // --------------------------------
  useEffect(() => {
    let isMounted = true;

    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const params = {};

        if (search.trim()) {
          params.search = search.trim();
        }

        // CATEGORY FILTER
        if (category !== "All") {
          const selectedCategory = categories.find(
            (item) =>
              String(item.id) === String(category) ||
              item.slug === category ||
              item.name === category
          );

          params.category = selectedCategory
            ? selectedCategory.slug
            : category;
        }

        // SORT FILTER
        if (sort === "low") {
          params.sort = "price_low";
        } else if (sort === "high") {
          params.sort = "price_high";
        } else if (sort === "default") {
          params.sort = "";
        }

        let allProducts = [];
        let currentPage = 1;
        let lastPage = 1;

        // GET ALL PAGINATED PRODUCTS
        do {
          const response = await api.get("/products", {
            params: {
              ...params,
              page: currentPage,
            },
          });

          const result = response.data?.data;

          let pageProducts = [];

          if (Array.isArray(result?.data)) {
            pageProducts = result.data;
          } else if (Array.isArray(result)) {
            pageProducts = result;
          }

          allProducts = [...allProducts, ...pageProducts];

          lastPage = Number(result?.last_page || 1);

          currentPage++;

        } while (currentPage <= lastPage);

        // SORT BY NAME
        if (sort === "name") {
          allProducts.sort((a, b) =>
            (a.name || "").localeCompare(b.name || "")
          );
        }

        if (isMounted) {
          setProducts(allProducts);
        }

      } catch (err) {
        console.error("Shop Products Error:", err);

        if (isMounted) {
          setProducts([]);

          setError(
            err.response?.data?.message ||
            "Unable to load products. Please try again."
          );
        }

      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchProducts();

    return () => {
      isMounted = false;
    };

  }, [search, category, categories, sort]);

  // --------------------------------
  // CATEGORY BUTTON
  // --------------------------------
  const handleCategoryChange = (slug) => {
    setCategory(slug);
  };

  // --------------------------------
  // CLEAR FILTERS
  // --------------------------------
  const clearFilters = () => {
    setSearch("");
    setCategory("All");
    setSort("default");
  };

  return (
    <div className="shop-page">

      {/* PAGE BANNER */}
      <section className="page-banner">
        <span>OUR COLLECTION</span>
        <h1>Shop Our Products 🧸</h1>
        <p>Find something lovely for someone special.</p>
      </section>

      <section className="shop-container">

        {/* SEARCH AND SORT */}
        <div className="shop-topbar">

          <div className="shop-search">
            <span>🔍</span>

            <input
              type="text"
              placeholder="Search teddy bears and gifts..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
          >
            <option value="default">Sort: Default</option>
            <option value="low">Price: Low to High</option>
            <option value="high">Price: High to Low</option>
            <option value="name">Name: A to Z</option>
          </select>

        </div>

        {/* CATEGORY FILTER */}
        <div className="shop-categories">

          <button
            type="button"
            className={
              category === "All" ? "filter-active" : ""
            }
            onClick={() => handleCategoryChange("All")}
          >
            All
          </button>

          {categories.map((item) => (
            <button
              type="button"
              key={item.id}
              className={
                category === item.slug ? "filter-active" : ""
              }
              onClick={() => handleCategoryChange(item.slug)}
            >
              {item.name}
            </button>
          ))}

        </div>

        {/* PRODUCT COUNT */}
        <div className="shop-results">
          <p>
            Showing{" "}
            <strong>
              {loading ? "..." : products.length}
            </strong>{" "}
            products
          </p>
        </div>

        {/* LOADING */}
        {loading && (
          <div className="empty-products">
            <h2>Loading Products... 🧸</h2>
          </div>
        )}

        {/* ERROR */}
        {!loading && error && (
          <div className="empty-products">
            <h2>Something Went Wrong</h2>
            <p>{error}</p>

            <button
              type="button"
              onClick={clearFilters}
            >
              Clear Filters
            </button>
          </div>
        )}

        {/* PRODUCTS */}
        {!loading && !error && products.length > 0 && (
          <div className="product-grid">

            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
              />
            ))}

          </div>
        )}

        {/* NO PRODUCTS */}
        {!loading && !error && products.length === 0 && (
          <div className="empty-products">
            <span>🧸</span>

            <h2>No Products Found</h2>

            <p>Try another search or category.</p>

            <button
              type="button"
              onClick={clearFilters}
            >
              Clear Filters
            </button>
          </div>
        )}

      </section>
    </div>
  );
}

export default Shop;
