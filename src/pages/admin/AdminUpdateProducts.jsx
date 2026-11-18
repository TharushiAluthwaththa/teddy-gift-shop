
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../../services/api";
import "./AdminUpdateProducts.css";

function AdminUpdateProducts() {

    const { id } = useParams();
    const navigate = useNavigate();

    const [categories, setCategories] = useState([]);

    const [formData, setFormData] = useState({
        name: "",
        category_id: "",
        description: "",
        price: "",
        old_price: "",
        rating: 0,
        stock: "",
        image: null,
        sizes: []
    });

    const [imagePreview, setImagePreview] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const availableSizes = [
        { value: "S", label: "Small (S)" },
        { value: "M", label: "Medium (M)" },
        { value: "L", label: "Large (L)" }
    ];

    // Image URL helper
    const getImageUrl = (image) => {
        if (!image) return "/images/teddy-placeholder.jpg";

        if (image.startsWith("http")) {
            return image;
        }

        const cleanImage = image
            .replace(/^\/+/, "")
            .replace(/^storage\//, "");

        return `http://127.0.0.1:8000/storage/${cleanImage}`;
    };

    // Load product and categories
    useEffect(() => {
        fetchProduct();
        fetchCategories();
    }, [id]);

    // Get selected product
    const fetchProduct = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get(`/admin/products/${id}`);

            const product = response.data.data;

            setFormData({
                name: product.name || "",
                category_id: product.category_id || "",
                description: product.description || "",
                price: product.price || "",
                old_price: product.old_price || "",
                rating: product.rating ?? 0,
                stock: product.stock ?? 0,
                image: null,
                sizes: Array.isArray(product.sizes)
                    ? product.sizes
                    : []
            });

            // Show existing database image
            setImagePreview(
                product.image_url || getImageUrl(product.image)
            );

        } catch (err) {
            console.error("Product loading error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to load product."
            );

        } finally {
            setLoading(false);
        }
    };

    // Get categories
    const fetchCategories = async () => {
        try {
            const response = await api.get("/categories");

            const data = Array.isArray(response.data)
                ? response.data
                : response.data.data || [];

            setCategories(data);

        } catch (err) {
            console.error("Category loading error:", err);
        }
    };

    // Handle normal input changes
    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    // Handle image selection
    const handleImageChange = (e) => {
        const file = e.target.files[0];

        if (!file) return;

        if (file.size > 5 * 1024 * 1024) {
            setError("Image size must be less than 5MB.");
            e.target.value = "";
            return;
        }

        setError("");

        setFormData((previous) => ({
            ...previous,
            image: file
        }));

        setImagePreview(URL.createObjectURL(file));
    };

    // Remove selected image
    const handleRemoveImage = () => {
        setFormData((previous) => ({
            ...previous,
            image: null
        }));

        // Reload original database image
        fetchProduct();
    };

    // Handle size selection
    const handleSizeChange = (size) => {
        setFormData((previous) => ({
            ...previous,
            sizes: previous.sizes.includes(size)
                ? previous.sizes.filter((item) => item !== size)
                : [...previous.sizes, size]
        }));
    };

    // Update product
    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setSaving(true);
            setError("");

            const data = new FormData();

            data.append("_method", "PUT");
            data.append("name", formData.name);
            data.append("category_id", formData.category_id);
            data.append("description", formData.description || "");
            data.append("price", formData.price);
            data.append("old_price", formData.old_price || "");
            data.append("rating", formData.rating);
            data.append("stock", formData.stock);

            // Append sizes
            formData.sizes.forEach((size) => {
                data.append("sizes[]", size);
            });

            // Append image only if a new image is selected
            if (formData.image) {
                data.append("image", formData.image);
            }

            await api.post(
                `/admin/products/${id}`,
                data
            );

            alert("Product updated successfully!");

            navigate("/admin/products");

        } catch (err) {
            console.error("Product update error:", err.response?.data);

            const validationErrors = err.response?.data?.errors;

            if (validationErrors) {
                const firstError = Object.values(validationErrors)[0];
                setError(firstError[0]);
            } else {
                setError(
                    err.response?.data?.message ||
                    "Unable to update product."
                );
            }

        } finally {
            setSaving(false);
        }
    };

    // Loading screen
    if (loading) {
        return (
            <div className="update-product-message">
                Loading product details...
            </div>
        );
    }

    // Error screen
    if (error && !formData.name) {
        return (
            <div className="update-product-message">
                <p>{error}</p>

                <button onClick={() => navigate("/admin/products")}>
                    Back to Products
                </button>
            </div>
        );
    }

    return (
        <div className="update-product-page">

            <div className="update-product-container">

                <h2>Update Product 🧸</h2>

                <p>Edit your product details below.</p>

                {error && (
                    <div className="update-error">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>

                    {/* Product Name */}
                    <div className="update-form-group">

                        <label>Product Name</label>

                        <input
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            required
                        />

                    </div>

                    {/* Category */}
                    <div className="update-form-group">

                        <label>Category</label>

                        <select
                            name="category_id"
                            value={formData.category_id}
                            onChange={handleChange}
                            required
                        >

                            <option value="">
                                Select Category
                            </option>

                            {categories.map((category) => (
                                <option
                                    key={category.id}
                                    value={category.id}
                                >
                                    {category.name}
                                </option>
                            ))}

                        </select>

                    </div>

                    {/* Product Image */}
                    <div className="update-form-group">

                        <label>Product Image</label>

                        <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={handleImageChange}
                        />

                        <small>
                            Allowed formats: JPG, PNG, WEBP.
                            Maximum size: 5MB.
                        </small>

                        {imagePreview && (
                            <div className="image-preview-container">

                                <img
                                    src={imagePreview}
                                    alt="Product Preview"
                                    className="product-image-preview"
                                    onError={(e) => {
                                        e.currentTarget.onerror = null;
                                        e.currentTarget.src =
                                            "/images/teddy-placeholder.jpg";
                                    }}
                                />

                                <button
                                    type="button"
                                    className="remove-image-btn"
                                    onClick={handleRemoveImage}
                                >
                                    Cancel New Image
                                </button>

                            </div>
                        )}

                    </div>

                    {/* Price */}
                    <div className="update-form-group">

                        <label>Price (Rs.)</label>

                        <input
                            type="number"
                            name="price"
                            value={formData.price}
                            onChange={handleChange}
                            min="0"
                            required
                        />

                    </div>

                    {/* Old Price */}
                    <div className="update-form-group">

                        <label>Old Price (Rs.)</label>

                        <input
                            type="number"
                            name="old_price"
                            value={formData.old_price}
                            onChange={handleChange}
                            min="0"
                        />

                    </div>

                    {/* Stock */}
                    <div className="update-form-group">

                        <label>Stock Quantity</label>

                        <input
                            type="number"
                            name="stock"
                            value={formData.stock}
                            onChange={handleChange}
                            min="0"
                            required
                        />

                    </div>

                    {/* Product Sizes */}
                    <div className="update-form-group">

                        <label>Available Sizes</label>

                        <div className="product-size-options">

                            {availableSizes.map((size) => (

                                <label
                                    key={size.value}
                                    className={`product-size-option ${
                                        formData.sizes.includes(size.value)
                                            ? "selected"
                                            : ""
                                    }`}
                                >

                                    <input
                                        type="checkbox"
                                        checked={formData.sizes.includes(size.value)}
                                        onChange={() =>
                                            handleSizeChange(size.value)
                                        }
                                    />

                                    <span>{size.label}</span>

                                </label>

                            ))}

                        </div>

                        <small>
                            Select all sizes available for this product.
                        </small>

                    </div>

                    {/* Rating */}
                    <div className="update-form-group">

                        <label>Rating</label>

                        <input
                            type="number"
                            name="rating"
                            value={formData.rating}
                            onChange={handleChange}
                            min="0"
                            max="5"
                            step="0.1"
                        />

                    </div>

                    {/* Description */}
                    <div className="update-form-group">

                        <label>Description</label>

                        <textarea
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            rows="5"
                        />

                    </div>

                    {/* Buttons */}
                    <div className="update-product-buttons">

                        <button
                            type="submit"
                            className="update-save-btn"
                            disabled={saving}
                        >
                            {saving
                                ? "Updating..."
                                : "Update Product"}
                        </button>

                        <button
                            type="button"
                            className="update-cancel-btn"
                            onClick={() => navigate("/admin/products")}
                        >
                            Cancel
                        </button>

                    </div>

                </form>

            </div>

        </div>
    );
}

export default AdminUpdateProducts;
