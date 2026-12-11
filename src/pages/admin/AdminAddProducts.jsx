
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import "./AdminAddProducts.css";

function AdminAddProducts() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        name: "",
        category_id: "",
        description: "",
        price: "",
        old_price: "",
        rating: 0,
        stock: 0,
        sizes: [],
        colors: [],
    });

    const [categories, setCategories] = useState([]);
    const [image, setImage] = useState(null);
    const [imagePreview, setImagePreview] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const availableSizes = [
        { value: "S", label: "Small (S)" },
        { value: "M", label: "Medium (M)" },
        { value: "L", label: "Large (L)" },
    ];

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

    // Load Categories
    useEffect(() => {
        loadCategories();
    }, []);

    // Clean image preview URL
    useEffect(() => {
        return () => {
            if (imagePreview) {
                URL.revokeObjectURL(imagePreview);
            }
        };
    }, [imagePreview]);

    const loadCategories = async () => {
        try {
            const response = await api.get("/categories");

            const categoryList = Array.isArray(response.data)
                ? response.data
                : response.data.data || [];

            setCategories(categoryList);
        } catch (error) {
            console.log("Category Error:", error);
            setError("Failed to load categories.");
        }
    };

    // Handle normal input changes
    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value,
        }));
    };

    // Handle size checkbox selection
    const handleSizeChange = (size) => {
        setFormData((previous) => ({
            ...previous,
            sizes: previous.sizes.includes(size)
                ? previous.sizes.filter((item) => item !== size)
                : [...previous.sizes, size],
        }));
    };

    // Handle color checkbox selection
    const handleColorChange = (color) => {
    setFormData((previous) => {
        const isSelected = previous.colors.includes(color);

        return {
            ...previous,
            colors: isSelected
                ? previous.colors.filter((item) => item !== color)
                : [...previous.colors, color],
        };
    });
};

    // Handle image selection
    const handleImageChange = (e) => {
        const selectedFile = e.target.files[0];

        if (!selectedFile) return;

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp",
        ];

        if (!allowedTypes.includes(selectedFile.type)) {
            setError("Please select a JPG, PNG or WEBP image.");
            e.target.value = "";
            return;
        }

        if (selectedFile.size > 5 * 1024 * 1024) {
            setError("Image size must be less than 5MB.");
            e.target.value = "";
            return;
        }

        setError("");
        setImage(selectedFile);
        setImagePreview(URL.createObjectURL(selectedFile));
    };

    // Remove selected image
    const handleRemoveImage = () => {
        setImage(null);
        setImagePreview("");
    };

    // Submit Product
    const handleSubmit = async (e) => {
        e.preventDefault();

        setLoading(true);
        setError("");

        try {
            const productData = new FormData();

            productData.append("name", formData.name);
            productData.append("category_id", formData.category_id);
            productData.append("description", formData.description);
            productData.append("price", formData.price);
            productData.append("old_price", formData.old_price);
            productData.append("rating", formData.rating);
            productData.append("stock", formData.stock);

            // Add selected sizes
            formData.sizes.forEach((size) => {
                productData.append("sizes[]", size);
            });

            // Add selected colors
            formData.colors.forEach((color) => {
                productData.append("colors[]", color);
            });

            // Add image
            if (image) {
                productData.append("image", image);
            }

            // Debug: Check selected colors before sending
            console.log("Selected Colors:", formData.colors);

            // Debug: Check all FormData values
            for (const [key, value] of productData.entries()) {
                console.log(key, value);
            }

            const response = await api.post(
                "/admin/products",
                productData
            );

            alert(
                response.data.message || "Product added successfully!"
            );

            navigate("/admin/products");

        } catch (error) {
            console.log("Add Product Error:", error.response?.data);

            const validationErrors = error.response?.data?.errors;

            if (validationErrors) {
                const firstError = Object.values(validationErrors)[0];
                setError(firstError[0]);
            } else {
                setError(
                    error.response?.data?.message ||
                    "Failed to add product."
                );
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="add-product-page">
            <div className="add-product-container">

                <h2>Add New Product</h2>
                <p>Enter the details of your new product.</p>

                {error && (
                    <div className="error-message">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>

                    {/* Product Name */}
                    <div className="form-group">
                        <label>Product Name</label>
                        <input
                            type="text"
                            name="name"
                            placeholder="Enter product name"
                            value={formData.name}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    {/* Category */}
                    <div className="form-group">
                        <label>Category</label>
                        <select
                            name="category_id"
                            value={formData.category_id}
                            onChange={handleChange}
                            required
                        >
                            <option value="">Select Category</option>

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
                    <div className="form-group">
                        <label>Product Image</label>

                        <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={handleImageChange}
                            required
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
                                />

                                <button
                                    type="button"
                                    className="remove-image-btn"
                                    onClick={handleRemoveImage}
                                >
                                    Remove Image
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Price */}
                    <div className="form-group">
                        <label>Product Price</label>
                        <input
                            type="number"
                            name="price"
                            placeholder="Enter product price"
                            value={formData.price}
                            onChange={handleChange}
                            min="0"
                            required
                        />
                    </div>

                    {/* Old Price */}
                    <div className="form-group">
                        <label>Old Price</label>
                        <input
                            type="number"
                            name="old_price"
                            placeholder="Enter old price"
                            value={formData.old_price}
                            onChange={handleChange}
                            min="0"
                        />
                    </div>

                    {/* Stock */}
                    <div className="form-group">
                        <label>Stock Quantity</label>
                        <input
                            type="number"
                            name="stock"
                            placeholder="Enter stock quantity"
                            value={formData.stock}
                            onChange={handleChange}
                            min="0"
                            required
                        />
                    </div>

                    {/* Product Sizes */}
                    <div className="form-group">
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
                                        onChange={() => handleSizeChange(size.value)}
                                    />
                                    <span>{size.label}</span>
                                </label>
                            ))}
                        </div>

                        <small>
                            Select all sizes available for this product.
                        </small>
                    </div>

                    {/* Product Colors */}
                    {/* Product Colors */}
                {/* Product Colors */}
<div className="form-group">
    <label>Available Colors</label>

    <div className="product-color-options">
        {availableColors.map((color) => (
            <label
                key={color}
                className={`product-color-option ${
                    formData.colors.includes(color) ? "selected" : ""
                }`}
            >
                <input
                    type="checkbox"
                    checked={formData.colors.includes(color)}
                    onChange={() => handleColorChange(color)}
                />

                <span>{color}</span>
            </label>
        ))}
    </div>

    <small>
        Select one or more colors available for this product.
    </small>

    {formData.colors.length > 0 && (
        <p className="selected-colors-text">
            Selected Colors: {formData.colors.join(", ")}
        </p>
    )}
</div>

                    {/* Rating */}
                    <div className="form-group">
                        <label>Rating</label>
                        <input
                            type="number"
                            name="rating"
                            placeholder="Enter rating"
                            value={formData.rating}
                            onChange={handleChange}
                            min="0"
                            max="5"
                            step="0.1"
                        />
                    </div>

                    {/* Description */}
                    <div className="form-group">
                        <label>Description</label>
                        <textarea
                            name="description"
                            placeholder="Enter product description"
                            value={formData.description}
                            onChange={handleChange}
                        />
                    </div>

                    {/* Buttons */}
                    <div className="add-product-buttons">
                        <button
                            type="submit"
                            className="add-product-btn"
                            disabled={loading}
                        >
                            {loading ? "Saving..." : "Add Product"}
                        </button>

                        <button
                            type="button"
                            className="cancel-product-btn"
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

export default AdminAddProducts;
