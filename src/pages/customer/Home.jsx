
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import ProductCard from "../../components/ProductCard";
import SEO from "../../components/SEO";

function Home() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchFeaturedProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("/products");

        let productList = [];

        if (Array.isArray(response.data)) {
          productList = response.data;
        } else if (Array.isArray(response.data?.data)) {
          productList = response.data.data;
        } else if (Array.isArray(response.data?.data?.data)) {
          productList = response.data.data.data;
        } else if (Array.isArray(response.data?.products)) {
          productList = response.data.products;
        }

        setProducts(productList.slice(0, 4));

      } catch (err) {
        console.error("Featured Products Error:", err);

        setError(
          err.response?.data?.message ||
          "Unable to load products. Please try again later."
        );

      } finally {
        setLoading(false);
      }
    };

    fetchFeaturedProducts();
  }, []);

  return (
    <div className="home-page">

      <SEO
        title="Handmade Flowers, Lamps & Unique Gifts in Sri Lanka"
        description="Discover beautiful handmade pipe cleaner flowers, decorative table lamps and unique gifts at LUVINA. Shop online with islandwide delivery across Sri Lanka."
      />

      {/* HERO SECTION */}

      <section className="hero">
        <div className="hero-content">

          <span className="hero-label">
            🎀 SPECIAL GIFTS FOR SPECIAL PEOPLE
          </span>

          <h1>
            Make Every Moment
            <span> More Special</span>
          </h1>

          <p>
            Discover beautiful handmade flowers and unique
            personalized gifts. Create beautiful memories
            with gifts made with love.
          </p>

          <div className="hero-buttons">
            <Link to="/shop" className="primary-btn">
              Shop Now →
            </Link>
          </div>

          <div className="hero-features">
            <span>✓ Quality Products</span>
            <span>✓ Custom Designs</span>
            <span>✓ Islandwide Delivery</span>
          </div>

        </div>

        <div className="hero-image">
          <img
            src="/images/Gemini_Generated_Image_3v562p3v562p3v56.jpg"
            alt="Beautiful handmade gifts from LUVINA"
          />

          <div className="hero-floating">
            Made with ❤️
          </div>
        </div>
      </section>

      {/* CATEGORIES */}

      <section className="section">

        <div className="section-heading">
          <span>EXPLORE OUR COLLECTION</span>
          <h2>Shop By Category</h2>
          <p>
            Find the perfect handmade gift for every special moment.
          </p>
        </div>

        <div className="category-grid">

          {/* FLOWERS */}

          <Link
            to="/flowers"
            className="category-card"
          >
            <img
              src="/images/flowers.jpeg"
              alt="Handmade pipe cleaner flowers"
            />

            <div>
              <h3>Flowers</h3>
              <span>Explore Flowers →</span>
            </div>
          </Link>

          {/* GIFT ITEMS */}

          <Link
            to="/gift-items"
            className="category-card"
          >
            <img
              src="/images/magicbicycle.jpg"
              alt="Unique handmade gift items"
            />

            <div>
              <h3>Gift Items</h3>
              <span>Discover Gifts →</span>
            </div>
          </Link>


 {/* FLOWERS */}
          <Link
            to="/flowers"
            className="category-card"
          >
            <img
              src="/images/rp1.jpeg"
              alt="Handmade pipe cleaner flowers"
            />

            <div>
              <h3>Flowers</h3>
              <span>Explore Flowers →</span>
            </div>
          </Link>



        </div>

      </section>

      {/* FEATURED PRODUCTS */}

      <section className="section featured-section">

        <div className="section-heading">
          <span>OUR CUSTOMER FAVORITES</span>
          <h2>Featured Products</h2>
          <p>
            Beautiful handmade products selected just for you.
          </p>
        </div>

        {loading && (
          <p className="loading-message">
            Loading featured products...
          </p>
        )}

        {error && (
          <p className="error-message">
            {error}
          </p>
        )}

        {!loading && !error && products.length === 0 && (
          <p className="empty-message">
            No featured products available.
          </p>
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

        <div className="center-button">
          <Link to="/shop" className="outline-btn">
            View All Products →
          </Link>
        </div>

      </section>

      {/* CUSTOMIZATION BANNER */}

      <section className="custom-banner">

        <div>
          <span>MAKE IT PERSONAL</span>

          <h2>
            Create Something
            <br />
            Special For You ❤️
          </h2>

          <p>
            Choose beautiful designs and create a unique
            handmade gift with a personal touch.
          </p>

          <Link to="/customization-chat" className="primary-btn">
            Customize Your Gift →
          </Link>
        </div>

        <img
          src="/images/magicbicycle.jpg"
          alt="Personalized handmade gifts"
        />

      </section>

      {/* WHY CHOOSE US */}

      <section className="section">

        <div className="section-heading">
          <span>WHY LUVINA?</span>
          <h2>Why Choose Us</h2>
        </div>

        <div className="benefit-grid">

          <div className="benefit-card">
            <span>🎀</span>
            <h3>Unique Products</h3>
            <p>
              Beautiful handmade products for your special occasions.
            </p>
          </div>

          <div className="benefit-card">
            <span>❤️</span>
            <h3>Personalized Designs</h3>
            <p>
              Create products with your own personal touch.
            </p>
          </div>

          <div className="benefit-card">
            <span>🚚</span>
            <h3>Islandwide Delivery</h3>
            <p>
              Send lovely products across Sri Lanka.
            </p>
          </div>

          <div className="benefit-card">
            <span>💬</span>
            <h3>Customer Support</h3>
            <p>
              Chat with us about your special gift ideas.
            </p>
          </div>

        </div>

      </section>

      {/* NEWSLETTER */}

      <section className="newsletter">

        <h2>Spread a Little Happiness 💗</h2>

        <p>
          Thank you for choosing LUVINA for your special moments.
        </p>

        <Link to="/shop" className="primary-btn">
          Explore Our Shop
        </Link>

      </section>

    </div>
  );
}

export default Home;
