
import { useEffect, useState } from "react";
import {
  Link,
  useSearchParams,
  useNavigate,
} from "react-router-dom";

import api from "../../services/api";
import ProductCard from "../../components/ProductCard";

function Categories() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const selectedCategory = searchParams.get("category") || "All";

  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);

  const [loadingCategories, setLoadingCategories] = useState(true);
  const [loadingProducts, setLoadingProducts] = useState(true);

  const [error, setError] = useState("");

  // Category Image URL
  const getImageUrl = (image) => {
    if (!image) {
      return "/images/GraduationTeddy.jpg";
    }

    if (image.startsWith("http")) {
      return image;
    }

    if (image.startsWith("/images/")) {
      return image;
    }

    return `http://127.0.0.1:8000${
      image.startsWith("/") ? image : `/${image}`
    }`;
  };

  // Load Categories
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await api.get("/categories");

        const categoryList = response.data?.data || [];

        setCategories(categoryList);
      } catch (err) {
        console.error("Categories Error:", err);
        setError("Unable to load categories.");
      } finally {
        setLoadingCategories(false);
      }
    };

    fetchCategories();
  }, []);

  // Load All Products with Pagination
  useEffect(() => {
    let isMounted = true;

    const fetchProducts = async () => {
      try {
        setLoadingProducts(true);

        let allProducts = [];
        let currentPage = 1;
        let lastPage = 1;

        do {
          const response = await api.get("/products", {
            params: {
              page: currentPage,
            },
          });

          const pagination = response.data?.data;
          const pageProducts = pagination?.data || [];

          allProducts = [...allProducts, ...pageProducts];

          lastPage = pagination?.last_page || 1;
          currentPage++;

        } while (currentPage <= lastPage);

        if (isMounted) {
          setProducts(allProducts);
        }

      } catch (err) {
        console.error("Products Error:", err);

        if (isMounted) {
          setError("Unable to load products.");
        }

      } finally {
        if (isMounted) {
          setLoadingProducts(false);
        }
      }
    };

    fetchProducts();

    return () => {
      isMounted = false;
    };
  }, []);

  // Find Selected Category
  const activeCategory = categories.find((item) => {
    return (
      item.slug?.toLowerCase() === selectedCategory.toLowerCase() ||
      item.name?.toLowerCase() === selectedCategory.toLowerCase()
    );
  });

  // Filter Products
  const filteredProducts =
    selectedCategory === "All"
      ? products
      : activeCategory
        ? products.filter(
            (product) =>
              product.category?.slug === activeCategory.slug ||
              Number(product.category_id) === Number(activeCategory.id)
          )
        : [];

  // Category Navigation
  const handleCategory = (slug) => {
    if (slug === "All") {
      navigate("/categories");
    } else if (slug === "flowers") {
      navigate("/flowers");
    } else if (slug === "gift-items") {
      navigate("/gift-items");
    } else {
      setSearchParams({ category: slug });
    }
  };

  return (
    <div className="categories-page">

      {/* PAGE BANNER */}
      <section className="page-banner">
        <span>FIND YOUR FAVORITE</span>

        <h1>Our Categories 💗</h1>

        <p>Explore our lovely collections.</p>
      </section>

      {/* CATEGORY CARDS */}
      <section className="section">

        {loadingCategories ? (
          <div className="empty-products">
            <h2>Loading Categories...  🎀 </h2>
          </div>
        ) : categories.length > 0 ? (

          <div className="category-grid">

            {categories.map((item) => (
              <div
                className="category-card category-select-card"
                key={item.id}
              >

                <img
                  src={getImageUrl(item.image)}
                  alt={item.name}
                />

                <div>
                  <span> 🎀 </span>

                  <h3>{item.name}</h3>

                  <p>
                    {item.description ||
                      "Explore our lovely collection."}
                  </p>

                  <button
                    onClick={() => handleCategory(item.slug)}
                  >
                    Explore Collection →
                  </button>
                </div>

              </div>
            ))}

          </div>

        ) : (
          <p className="empty-message">
            No categories available.
          </p>
        )}

      </section>

      {/* CATEGORY PRODUCTS */}
      <section className="section category-products">

        <div className="section-heading">

          <span>EXPLORE PRODUCTS</span>

          <h2>
            {selectedCategory === "All"
              ? "All Collections"
              : activeCategory?.name || "Selected Collection"}
          </h2>

          <p>
            Find your perfect gift from our collection.
          </p>

        </div>

        {/* CATEGORY FILTER */}
        <div className="shop-categories">

          <button
            className={
              selectedCategory === "All"
                ? "filter-active"
                : ""
            }
            onClick={() => handleCategory("All")}
          >
            All
          </button>

          {categories.map((item) => (
            <button
              key={item.id}
              className={
                selectedCategory === item.slug
                  ? "filter-active"
                  : ""
              }
              onClick={() => handleCategory(item.slug)}
            >
              {item.name}
            </button>
          ))}

        </div>

        {/* LOADING */}
        {loadingProducts && (
          <div className="empty-products">
            <h2>Loading Products...  🎀 </h2>
          </div>
        )}

        {/* ERROR */}
        {!loadingProducts && error && (
          <div className="empty-products">
            <h2>Something Went Wrong</h2>
            <p>{error}</p>
          </div>
        )}

        {/* PRODUCTS */}
        {!loadingProducts &&
          !error &&
          filteredProducts.length > 0 && (

            <div className="product-grid">

              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                />
              ))}

            </div>
          )}

        {/* EMPTY */}
        {!loadingProducts &&
          !error &&
          filteredProducts.length === 0 && (

            <div className="empty-products">

              <span> 🎀 </span>

              <h2>No Products Available</h2>

              <p>
                Try selecting another category.
              </p>

            </div>
          )}

        {/* VIEW ALL */}
        <div className="center-button">

          <Link to="/shop" className="outline-btn">
            View All Products →
          </Link>

        </div>

      </section>

    </div>
  );
}

export default Categories;
