
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../../services/api";
import "./ProductDetails.css";

function ProductDetails() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [product, setProduct] = useState(null);
    const [selectedColor, setSelectedColor] = useState("");
    const [selectedSize, setSelectedSize] = useState("");
    const [quantity, setQuantity] = useState(1);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Load product details
    useEffect(() => {
        const fetchProduct = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await api.get(`/products/${id}`);

                const productData = response.data.data;

                setProduct(productData);

                // Default color
                if (productData.colors?.length > 0) {
                    setSelectedColor(productData.colors[0]);
                }

            } catch (err) {
                console.error("Product loading error:", err);
                setError("Product details could not be loaded.");
            } finally {
                setLoading(false);
            }
        };

        fetchProduct();
    }, [id]);

    // Convert sizes into an array safely
    const getSizes = () => {
        if (!product?.sizes) {
            return ["S", "M", "L"];
        }

        if (Array.isArray(product.sizes)) {
            return product.sizes;
        }

        if (typeof product.sizes === "string") {
            try {
                const parsedSizes = JSON.parse(product.sizes);

                return Array.isArray(parsedSizes)
                    ? parsedSizes
                    : ["S", "M", "L"];
            } catch {
                return ["S", "M", "L"];
            }
        }

        return ["S", "M", "L"];
    };

    const sizes = product ? getSizes() : [];

    // Convert colors into an array safely
    const colors = Array.isArray(product?.colors)
        ? product.colors
        : [];

    // Product image URL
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

    // Quantity increase
    const increaseQuantity = () => {
        if (quantity < product.stock) {
            setQuantity(quantity + 1);
        }
    };

    // Quantity decrease
    const decreaseQuantity = () => {
        if (quantity > 1) {
            setQuantity(quantity - 1);
        }
    };

    // Add to Cart
    const handleAddToCart = async () => {

        //if (!localStorage.getItem("token"))
          if (!localStorage.getItem("auth_token"))   
            {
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

    // Add to Wishlist
    
const handleAddToWishlist = async () => {

    //if (!localStorage.getItem("token")) 
        if (!localStorage.getItem("auth_token")) 
        {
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


    if (loading) {
        return (
            <div className="product-loading">
                Loading product details...
            </div>
        );
    }

    if (error || !product) {
        return (
            <div className="product-error">
                {error || "Product not found."}
            </div>
        );
    }

    return (
        <div className="product-details-container">

            {/* Product Image */}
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

            {/* Product Information */}
            <div className="product-details-info">

                <h1>{product.name}</h1>

                <p className="product-category">
                    {product.category?.name}
                </p>

                <div className="product-rating">
                    ⭐ {product.rating || 0}
                </div>

                <div className="product-price">
                    Rs. {Number(product.price).toLocaleString("en-LK")}

                    {product.old_price && (
                        <span className="old-price">
                            Rs. {Number(product.old_price).toLocaleString("en-LK")}
                        </span>
                    )}
                </div>

                <p className="product-description">
                    {product.description}
                </p>

                {/* Size Selection */}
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

                {/* Color Selection */}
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

                {/* Stock */}
                <p className="product-stock">
                    {product.stock > 0
                        ? `In Stock: ${product.stock}`
                        : "Out of Stock"}
                </p>

                {/* Quantity */}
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

                {/* Buttons */}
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
