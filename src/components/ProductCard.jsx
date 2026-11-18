
import { Link } from "react-router-dom";

function getImageUrl(image) {
  if (!image) {
    return "/images/teddy-placeholder.jpg";
  }

  // Already complete URL
  if (image.startsWith("http://") || image.startsWith("https://")) {
    return image;
  }

  // React public images
  if (image.startsWith("/images/")) {
    return image;
  }

  // Laravel storage image paths
  if (image.startsWith("/storage/")) {
    return `http://127.0.0.1:8000${image}`;
  }

  if (image.startsWith("storage/")) {
    return `http://127.0.0.1:8000/${image}`;
  }

  // Laravel uploaded product images
  return `http://127.0.0.1:8000/storage/${image.replace(/^\/+/, "")}`;
}

function ProductCard({ product }) {
  if (!product) return null;

  const imageUrl = getImageUrl(product.image);

  const categoryName =
    product.category?.name || "TeddyLove Gift";

  const price = Number(product.price || 0);
  const oldPrice = Number(product.old_price || 0);
  const stock = Number(product.stock || 0);

  const productLink = `/product/${product.slug || product.id}`;

  return (
    <div className="product-card">

      {/* PRODUCT IMAGE */}
      <div className="product-image">

        <Link to={productLink}>
          <img
            src={imageUrl}
            alt={product.name || "TeddyLove Product"}
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = "/images/teddy-placeholder.jpg";
            }}
          />
        </Link>

        {product.featured && (
          <span className="product-badge">
            Featured
          </span>
        )}

        {stock <= 0 && (
          <span className="product-badge">
            Out of Stock
          </span>
        )}

        <Link to={productLink} className="quick-view">
          View Details
        </Link>

      </div>

      {/* PRODUCT INFORMATION */}
      <div className="product-info">

        <span className="product-category">
          {categoryName}
        </span>

        <Link to={productLink}>
          <h3>{product.name}</h3>
        </Link>

        <div className="product-rating">
          ⭐ {Number(product.rating || 0).toFixed(1)}
        </div>

        {/* PRICE */}
        <div className="product-price">

          <strong>
            Rs. {price.toLocaleString("en-LK")}
          </strong>

          {oldPrice > price && (
            <del>
              Rs. {oldPrice.toLocaleString("en-LK")}
            </del>
          )}

        </div>

        {/* STOCK */}
        <p className="product-stock">
          {stock > 0
            ? `✓ ${stock} Available`
            : "Out of Stock"}
        </p>

        {/* VIEW PRODUCT */}
        <Link to={productLink} className="product-button">
          View Product →
        </Link>

      </div>
    </div>
  );
}

export default ProductCard;
