
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../../services/api";
import SEO from "../../components/SEO";
import "./ProductDetails.css";

function ProductDetails() {
    // GET SLUG FROM URL
    const { slug } = useParams();
    const navigate = useNavigate();

    const [product, setProduct] = useState(null);
    const [selectedColor, setSelectedColor] = useState("");
    const [selectedSize, setSelectedSize] = useState("");
    const [quantity, setQuantity] = useState(1);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // LOAD PRODUCT DETAILS
    useEffect(() => {
        const fetchProduct = async () => {
            try {
                setLoading(true);
                setError("");
                setProduct(null);

                const response = await api.get(`/products/${slug}`);

                const productData = response.data?.data;

                if (!productData) {
                    throw new Error("Product not found.");
                }

                setProduct(productData);

                // Set default color
                const productColors = Array.isArray(productData.colors)
                    ? productData.colors
                    : [];

                setSelectedColor(productColors[0] || "");
                setSelectedSize("");
                setQuantity(1);

            } catch (err) {
                console.error("Product loading error:", err);
                console.error("API Error Response:", err.response?.data);

                setError(
                    err.response?.data?.message ||
                    "Product details could not be loaded."
                );

            } finally {
                setLoading(false);
            }
        };

        if (slug) {
            fetchProduct();
        } else {
            setError("Product URL slug is missing.");
            setLoading(false);
        }

    }, [slug]);

    // GET PRODUCT SIZES
    const getSizes = () => {
        if (!product?.sizes) {
            return [];
        }

        if (Array.isArray(product.sizes)) {
            return product.sizes;
        }

        if (typeof product.sizes === "string") {
            try {
                const parsedSizes = JSON.parse(product.sizes);

                return Array.isArray(parsedSizes)
                    ? parsedSizes
                    : [];
            } catch {
                return [];
            }
        }

        return [];
    };

    const sizes = product ? getSizes() : [];

    // GET PRODUCT COLORS
    const getColors = () => {
        if (!product?.colors) {
            return [];
        }

        if (Array.isArray(product.colors)) {
            return product.colors;
        }

        if (typeof product.colors === "string") {
            try {
                const parsedColors = JSON.parse(product.colors);

                return Array.isArray(parsedColors)
                    ? parsedColors
                    : [];
            } catch {
                return [];
            }
        }

        return [];
    };

    const colors = product ? getColors() : [];

    // PRODUCT IMAGE URL
    const getProductImage = () => {
        if (!product) {
            return "/images/placeholder.png";
        }

        const image = product.image_url || product.image;

        if (!image) {
            return "/images/placeholder.png";
        }

        if (image.startsWith("http")) {
            return image;
        }

        const cleanImage = image
            .replace(/^\/+/, "")
            .replace(/^storage\//, "");

        return `http://127.0.0.1:8000/storage/${cleanImage}`;
    };

    const productImage = getProductImage();

    // INCREASE QUANTITY
    const increaseQuantity = () => {
        if (quantity < Number(product.stock)) {
            setQuantity((previous) => previous + 1);
        }
    };

    // DECREASE QUANTITY
    const decreaseQuantity = () => {
        if (quantity > 1) {
            setQuantity((previous) => previous - 1);
        }
    };

    // ADD TO CART
    const handleAddToCart = async () => {
        if (!localStorage.getItem("auth_token")) {
            alert("Please login first.");
            navigate("/login");
            return;
        }

        if (sizes.length > 0 && !selectedSize) {
            alert("Please select a product size.");
            return;
        }

        if (colors.length > 0 && !selectedColor) {
            alert("Please select a product color.");
            return;
        }

        if (product.stock <= 0) {
            alert("This product is out of stock.");
            return;
        }

        try {
            await api.post("/cart", {
                product_id: product.id,
                quantity: quantity,
                size: selectedSize,
                color: selectedColor
            });

            alert("Product added to cart successfully!");
            navigate("/cart");

        } catch (err) {
            console.error("Add to cart error:", err);

            alert(
                err.response?.data?.message ||
                "Could not add product to cart."
            );
        }
    };

    // ADD TO WISHLIST
    const handleAddToWishlist = async () => {
        if (!localStorage.getItem("auth_token")) {
            alert("Please login first.");
            navigate("/login");
            return;
        }

        try {
            const response = await api.post("/wishlist", {
                product_id: product.id
            });

            alert(response.data.message);

        } catch (err) {
            console.error("Wishlist Error:", err);

            alert(
                err.response?.data?.message ||
                "Could not add product to wishlist."
            );
        }
    };

    // LOADING
    if (loading) {
        return (
            <div className="product-loading">
                Loading product details...
            </div>
        );
    }

    // ERROR
    if (error || !product) {
        return (
            <div className="product-error">
                {error || "Product not found."}
            </div>
        );
    }

    // PRODUCT DETAILS PAGE
    return (
        <div className="product-details-container">

            {/* DYNAMIC PRODUCT SEO */}
            <SEO
                title={product.name}
                description={
                    product.description ||
                    `Discover ${product.name} at LUVINA. Shop beautiful handmade products and unique gifts with islandwide delivery across Sri Lanka.`
                }
            />

            {/* PRODUCT IMAGE */}
            <div className="product-details-image">
                <img
                    src={productImage}
                    alt={product.name}
                    onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = "/images/placeholder.png";
                    }}
                />
            </div>

            {/* PRODUCT INFORMATION */}
            <div className="product-details-info">

                <h1>{product.name}</h1>

                <p className="product-category">
                    {product.category?.name}
                </p>

                <div className="product-rating">
                    ⭐ {product.rating || 0}
                </div>

                {/* PRICE */}
                <div className="product-price">
                    Rs. {Number(product.price).toLocaleString("en-LK")}

                    {product.old_price && (
                        <span className="old-price">
                            Rs. {Number(product.old_price).toLocaleString("en-LK")}
                        </span>
                    )}
                </div>

                {/* DESCRIPTION */}
                <p className="product-description">
                    {product.description}
                </p>

                {/* SIZE SELECTION */}
                {sizes.length > 0 && (
                    <div className="product-option">
                        <h3>Select Size</h3>

                        <div className="option-buttons">
                            {sizes.map((size) => (
                                <button
                                    type="button"
                                    key={size}
                                    className={
                                        selectedSize === size
                                            ? "option-btn option-active"
                                            : "option-btn"
                                    }
                                    onClick={() => setSelectedSize(size)}
                                >
                                    {size}
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {/* COLOR SELECTION */}
                {colors.length > 0 && (
                    <div className="product-option">
                        <h3>Select Color</h3>

                        <div className="option-buttons">
                            {colors.map((color) => (
                                <button
                                    type="button"
                                    key={color}
                                    className={
                                        selectedColor === color
                                            ? "option-btn option-active"
                                            : "option-btn"
                                    }
                                    onClick={() => setSelectedColor(color)}
                                >
                                    {color}
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {/* STOCK */}
                <p className="product-stock">
                    {product.stock > 0
                        ? `In Stock: ${product.stock}`
                        : "Out of Stock"}
                </p>

                {/* QUANTITY */}
                <div className="quantity-section">
                    <h3>Quantity</h3>

                    <div className="quantity-controls">

                        <button
                            type="button"
                            onClick={decreaseQuantity}
                            disabled={quantity <= 1}
                        >
                            -
                        </button>

                        <span>{quantity}</span>

                        <button
                            type="button"
                            onClick={increaseQuantity}
                            disabled={quantity >= product.stock}
                        >
                            +
                        </button>

                    </div>
                </div>

                {/* ACTION BUTTONS */}
                <div className="product-action-buttons">

                    <button
                        type="button"
                        className="add-cart-btn"
                        onClick={handleAddToCart}
                        disabled={product.stock <= 0}
                    >
                        Add to Cart 🛒
                    </button>

                    <button
                        type="button"
                        className="wishlist-btn"
                        onClick={handleAddToWishlist}
                    >
                        ♡ Wishlist
                    </button>

                </div>

            </div>
        </div>
    );
}

export default ProductDetails;
