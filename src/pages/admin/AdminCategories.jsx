
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import "./AdminCategories.css";

function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    status: true,
  });

  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");

  // Load categories
  const fetchCategories = async () => {
    try {
      setLoading(true);

      const response = await api.get("/admin/categories", {
        params: { search },
      });

      const result = response.data.data;

      setCategories(
        Array.isArray(result) ? result : result?.data || []
      );
    } catch (error) {
      console.error(error);
      alert(
        error.response?.data?.message ||
        "Unable to load categories."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, [search]);

  // Form input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Image selection
  const handleImageChange = (e) => {
    const file = e.target.files[0];

    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      alert("Please select JPG, PNG or WEBP image.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("Image must be less than 5MB.");
      e.target.value = "";
      return;
    }

    setImage(file);
    setPreview(URL.createObjectURL(file));
  };

  // Reset form
  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
      status: true,
    });

    setImage(null);
    setPreview("");
    setEditingId(null);
    setShowForm(false);
  };

  // Add category
  

const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name.trim()) {
        alert("Please enter category name.");
        return;
    }

    if (image && !(image instanceof File)) {
        alert("Please select a valid image file.");
        return;
    }

    try {
        setSaving(true);

        const data = new FormData();

        data.append("name", formData.name.trim());
        data.append("description", formData.description || "");
        data.append("status", formData.status ? "1" : "0");

        if (image instanceof File) {
            data.append("image", image, image.name);
        }

        console.log("Request image:", image);
        console.log("Is File:", image instanceof File);

        if (editingId) {

            // UPDATE CATEGORY - POST
            const response = await api.post(
                `/admin/categories/${editingId}`,
                data
            );

            console.log(response.data);

            alert("Category updated successfully!");

        } else {

            // ADD CATEGORY - POST
            const response = await api.post(
                "/admin/categories",
                data
            );

            console.log(response.data);

            alert("Category added successfully!");
        }

        resetForm();

        await fetchCategories();

    } catch (error) {

        console.error("Category save error:", error);
        console.error("Server response:", error.response?.data);

        const errors = error.response?.data?.errors;

        if (errors) {
            alert(Object.values(errors).flat().join("\n"));
        } else {
            alert(
                error.response?.data?.message ||
                "Something went wrong."
            );
        }

    } finally {
        setSaving(false);
    }
};


  // Edit category
  const handleEdit = async (id) => {
    try {
      const response = await api.get(`/admin/categories/${id}`);

      const category = response.data.data;

      setEditingId(id);

      setFormData({
        name: category.name || "",
        description: category.description || "",
        status: Boolean(category.status),
      });

      setImage(null);
      setPreview(
        category.image
          ? getImageUrl(category.image)
          : ""
      );

      setShowForm(true);
    } catch (error) {
      console.error(error);
      alert("Unable to load category.");
    }
  };

  // Delete category
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this category?"
    );

    if (!confirmed) return;

    try {
      await api.delete(`/admin/categories/${id}`);

      alert("Category deleted successfully!");
      fetchCategories();
    } catch (error) {
      alert(
        error.response?.data?.message ||
        "Unable to delete category."
      );
    }
  };

  // Image URL
  const getImageUrl = (image) => {
    if (!image) {
      return "https://placehold.co/300x200?text=Category";
    }

    if (image.startsWith("http")) return image;

    const cleanImage = image.replace(/^\/+/, "");

    if (cleanImage.startsWith("storage/")) {
      return `http://127.0.0.1:8000/${cleanImage}`;
    }

    return `http://127.0.0.1:8000/storage/${cleanImage}`;
  };

  return (
    <div className="admin-categories-page">

      {/* Header */}
      <div className="categories-header">
        <div>
          <h1>Category Management</h1>
          <p>Manage your TeddyLove product categories</p>
        </div>

        <button
          className="add-category-btn"
          onClick={() => {
            resetForm();
            setShowForm(true);
          }}
        >
          + Add New Category
        </button>
      </div>

      {/* Statistics */}
      <div className="category-stats">
        <div className="category-stat-card">
          <h3>Total Categories</h3>
          <h2>{categories.length}</h2>
        </div>

        <div className="category-stat-card">
          <h3>Active Categories</h3>
          <h2>
            {categories.filter((c) => c.status).length}
          </h2>
        </div>

        <div className="category-stat-card">
          <h3>Inactive Categories</h3>
          <h2>
            {categories.filter((c) => !c.status).length}
          </h2>
        </div>
      </div>

      {/* Add / Edit Form */}
      {showForm && (
        <div className="category-form-card">

          <div className="category-form-header">
            <h2>
              {editingId ? "Edit Category" : "Add New Category"}
            </h2>

            <button onClick={resetForm}>✕</button>
          </div>

          <form onSubmit={handleSubmit}>

            <div className="category-form-grid">

              <div className="category-input-group">
                <label>Category Name *</label>

                <input
                  type="text"
                  name="name"
                  placeholder="Enter category name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="category-input-group">
                <label>Status</label>

                <select
                  name="status"
                  value={formData.status ? "1" : "0"}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      status: e.target.value === "1",
                    }))
                  }
                >
                  <option value="1">Active</option>
                  <option value="0">Inactive</option>
                </select>
              </div>

              <div className="category-input-group full-width">
                <label>Description</label>

                <textarea
                  name="description"
                  placeholder="Enter category description"
                  rows="4"
                  value={formData.description}
                  onChange={handleChange}
                />
              </div>

              <div className="category-input-group full-width">
                <label>Category Image</label>

                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleImageChange}
                />

                {preview && (
                  <div className="category-image-preview">
                    <img src={preview} alt="Category Preview" />

                    <button
                      type="button"
                      onClick={() => {
                        setImage(null);
                        setPreview("");
                      }}
                    >
                      Remove Image
                    </button>
                  </div>
                )}
              </div>

            </div>

            <div className="category-form-actions">
              <button
                type="button"
                className="cancel-category-btn"
                onClick={resetForm}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="save-category-btn"
                disabled={saving}
              >
                {saving
                  ? "Saving..."
                  : editingId
                    ? "Update Category"
                    : "Save Category"}
              </button>
            </div>

          </form>
        </div>
      )}

      {/* Category List */}
      <div className="category-list-card">

        <div className="category-list-header">
          <div>
            <h2>All Categories</h2>
            <p>View and manage your categories</p>
          </div>

          <input
            type="search"
            placeholder="Search categories..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {loading ? (
          <p className="category-loading">Loading categories...</p>
        ) : categories.length === 0 ? (
          <div className="category-empty">
            <h3>No Categories Found</h3>
            <p>Add your first category to get started.</p>
          </div>
        ) : (
          <div className="category-table-wrapper">

            <table className="category-table">
              <thead>
                <tr>
                  <th>Image</th>
                  <th>Category Name</th>
                  <th>Slug</th>
                  <th>Products</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {categories.map((category) => (
                  <tr key={category.id}>

                    <td>
                      <img
                        className="category-table-image"
                        src={getImageUrl(category.image)}
                        alt={category.name}
                      />
                    </td>

                    <td>
                      <strong>{category.name}</strong>
                    </td>

                    <td>{category.slug}</td>

                    <td>{category.products_count ?? 0}</td>

                    <td>
                      <span
                        className={
                          category.status
                            ? "category-status active"
                            : "category-status inactive"
                        }
                      >
                        {category.status ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td>
                      <div className="category-actions">
                        <button
                          className="edit-category-btn"
                          onClick={() => handleEdit(category.id)}
                        >
                          Edit
                        </button>

                        <button
                          className="delete-category-btn"
                          onClick={() => handleDelete(category.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>

          </div>
        )}
      </div>

    </div>
  );
}

export default AdminCategories;
