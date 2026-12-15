
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Heart, ShoppingBag, Trash2 } from "lucide-react";

import api from "../../services/api";
import SEO from "../../components/SEO";
import "./Wishlist.css";

function Wishlist() {
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [removing, setRemoving] = useState(null);

  const fetchWishlist = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/wishlist");
      setWishlist(response.data.data || []);

    } catch (err) {
      console.error("Wishlist Error:", err);

      setError(
        err.response?.status === 401
          ? "Please login to view your wishlist."
          : "Unable to load wishlist. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWishlist();
  }, []);

  const removeWishlist = async (productId) => {
    try {
      setRemoving(productId);

      await api.delete(`/wishlist/${productId}`);

      setWishlist((previous) =>
        previous.filter(
          (item) => item.product_id !== productId
        )
      );

    } catch (err) {
      console.error("Remove Wishlist Error:", err);
      alert("Unable to remove product from wishlist.");
    } finally {
      setRemoving(null);
    }
  };

  const getImageUrl = (product) => {
    const image =
      product?.image_url ||
      product?.image ||
      product?.image_path;

    if (!image) return "/images/no-image.png";

    if (image.startsWith("http")) return image;

    return `http://127.0.0.1:8000/storage/${image.replace(/^\/+/, "")}`;
  };

  if (loading) {
    return (
      <div className="wishlist-loading">
        <div className="wishlist-spinner"></div>
        <p>Loading your wishlist...</p>
      </div>
    );
  }

  if (error) {
    return (
      <>
        <SEO
          title="My Wishlist"
          description="View your favourite LUVINA products."
          noIndex={true}
        />

        <div className="wishlist-message">
          <Heart size={45} />
          <h2>Wishlist unavailable</h2>
          <p>{error}</p>
          <button onClick={fetchWishlist}>Try Again</button>
        </div>
      </>
    );
  }

  return (
    <>
      <SEO
        title="My Wishlist"
        description="View and manage your favourite handmade products and gifts at LUVINA."
        noIndex={true}
      />

      <div className="wishlist-page">
        <div className="wishlist-container">

          <div className="wishlist-header">
            <div className="wishlist-heading">
              <Heart size={30} />
              <h1>My Wishlist</h1>
            </div>

            <p>All your favourite LUVINA products in one place.</p>

            <span className="wishlist-count">
              {wishlist.length}{" "}
              {wishlist.length === 1 ? "Item" : "Items"}
            </span>
          </div>

          {wishlist.length === 0 ? (
            <div className="wishlist-empty">
              <div className="empty-heart">
                <Heart size={55} />
              </div>

              <h2>Your wishlist is empty!</h2>

              <p>
                You haven't added any favourite products yet.
                Start exploring and save your favourites.
              </p>

              <Link to="/products" className="wishlist-shop-btn">
                <ShoppingBag size={18} />
                Explore Products
              </Link>
            </div>
          ) : (
            <div className="wishlist-grid">
              {wishlist.map((item) => {
                const product = item.product;

                if (!product) return null;

                return (
                  <div className="wishlist-card" key={item.id}>

                    <button
                      className="wishlist-remove"
                      onClick={() => removeWishlist(item.product_id)}
                      disabled={removing === item.product_id}
                      aria-label="Remove from wishlist"
                      title="Remove from wishlist"
                    >
                      <Trash2 size={17} />
                    </button>

                    <Link
                      to={`/products/${product.id}`}
                      className="wishlist-image-link"
                    >
                      <div className="wishlist-image-box">
                        <img
                          src={getImageUrl(product)}
                          alt={product.name}
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = "/images/no-image.png";
                          }}
                        />
                      </div>
                    </Link>

                    <div className="wishlist-info">
                      <h3>{product.name}</h3>

                      <p className="wishlist-price">
                        Rs.{" "}
                        {Number(product.price || 0).toLocaleString(
                          "en-LK",
                          { minimumFractionDigits: 2 }
                        )}
                      </p>

                      <Link
                        to={`/products/${product.id}`}
                        className="wishlist-view-btn"
                      >
                        View Product
                      </Link>
                    </div>

                  </div>
                );
              })}
            </div>
          )}

        </div>
      </div>
    </>
  );
}

export default Wishlist;
