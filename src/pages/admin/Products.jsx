
import { useState, useEffect } from "react";
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  X,
  Eye,
  EyeOff,
  Pizza,
} from "lucide-react";
import api from "../../services/api";
import "./Products.css";

function Products() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");

  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const initialForm = {
    name: "",
    categoryId: "",
    price: "",
    description: "",
    status: "Available",
  };

  const [form, setForm] = useState(initialForm);

  // LOAD PRODUCTS AND CATEGORIES FROM DATABASE
  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      const [productsResponse, categoriesResponse] = await Promise.all([
        api.get("/admin/products"),
        api.get("/categories"),
      ]);

      setProducts(productsResponse.data.products || []);
      setCategories(categoriesResponse.data.categories || []);
    } catch (err) {
      console.error("Load products error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load products. Please check your connection."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // SEARCH AND CATEGORY FILTER
  const filteredProducts = products.filter((product) => {
    const productName = (product.name || "").toLowerCase();

    const matchesSearch = productName.includes(search.toLowerCase());

    const matchesCategory =
      categoryFilter === "All" ||
      String(product.category_id) === categoryFilter;

    return matchesSearch && matchesCategory;
  });

  // OPEN ADD PRODUCT MODAL
  const openAddModal = () => {
    setEditingProduct(null);

    setForm({
      ...initialForm,
      categoryId: categories.length > 0 ? String(categories[0].id) : "",
    });

    setError("");
    setSuccess("");
    setShowModal(true);
  };

  // OPEN EDIT PRODUCT MODAL
  const openEditModal = (product) => {
    setEditingProduct(product);

    setForm({
      name: product.name || "",
      categoryId: String(product.category_id || ""),
      price: product.price || "",
      description: product.description || "",
      status: product.is_available ? "Available" : "Unavailable",
    });

    setError("");
    setSuccess("");
    setShowModal(true);
  };

  // ADD OR UPDATE PRODUCT
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.categoryId) {
      setError("Please select a product category.");
      return;
    }

    if (!form.name.trim()) {
      setError("Product name is required.");
      return;
    }

    if (!form.price || Number(form.price) <= 0) {
      setError("Please enter a valid product price.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const productData = {
        name: form.name.trim(),
        description: form.description.trim(),
        price: Number(form.price),
        category_id: Number(form.categoryId),
        is_available: form.status === "Available",
        is_featured: editingProduct
          ? Boolean(editingProduct.is_featured)
          : false,
        image_url: editingProduct?.image_url || null,
      };

      if (editingProduct) {
        await api.put(
          `/admin/products/${editingProduct.id}`,
          productData
        );

        setSuccess("Product updated successfully!");
      } else {
        await api.post("/admin/products", productData);

        setSuccess("Product added successfully!");
      }

      setShowModal(false);
      setEditingProduct(null);
      setForm(initialForm);

      await loadData();

      setSuccess(
        editingProduct
          ? "Product updated successfully!"
          : "Product added successfully!"
      );
    } catch (err) {
      console.error("Save product error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to save product. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  // REMOVE PRODUCT FROM CUSTOMER MENU
  const deleteProduct = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to remove this product from the customer menu?"
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      await api.delete(`/admin/products/${id}`);

      await loadData();

      setSuccess("Product removed from the customer menu successfully!");
    } catch (err) {
      console.error("Delete product error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to remove product. Please try again."
      );
    }
  };

  // TOGGLE PRODUCT AVAILABILITY
  const toggleAvailability = async (product) => {
    try {
      setError("");
      setSuccess("");

      await api.put(`/admin/products/${product.id}`, {
        is_available: !product.is_available,
      });

      await loadData();

      setSuccess(
        product.is_available
          ? "Product marked as unavailable."
          : "Product is now available."
      );
    } catch (err) {
      console.error("Update availability error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to update product availability."
      );
    }
  };

  const availableCount = products.filter(
    (product) => product.is_available
  ).length;

  const unavailableCount = products.length - availableCount;

  return (
    <>
      <div className="admin-main products-main">
        <header className="products-header">
          <div>
            <h1>Products Management</h1>
            <p>Manage your pizza menu and product availability.</p>
          </div>

          <button
            type="button"
            className="add-product-btn"
            onClick={openAddModal}
            disabled={loading || categories.length === 0}
          >
            <Plus size={19} />
            Add Product
          </button>
        </header>

        {/* FEEDBACK MESSAGES */}
        {error && (
          <div
            role="alert"
            style={{
              padding: "12px 16px",
              marginBottom: "18px",
              background: "#fee2e2",
              color: "#b91c1c",
              borderRadius: "8px",
            }}
          >
            {error}
          </div>
        )}

        {success && (
          <div
            role="status"
            style={{
              padding: "12px 16px",
              marginBottom: "18px",
              background: "#dcfce7",
              color: "#166534",
              borderRadius: "8px",
            }}
          >
            {success}
          </div>
        )}

        {/* PRODUCT STATISTICS */}
        <section className="products-stats">
          <div className="product-stat-card">
            <span>Total Products</span>
            <h2>{products.length}</h2>
          </div>

          <div className="product-stat-card">
            <span>Available</span>
            <h2>{availableCount}</h2>
          </div>

          <div className="product-stat-card">
            <span>Unavailable</span>
            <h2>{unavailableCount}</h2>
          </div>
        </section>

        {/* PRODUCTS TABLE */}
        <section className="products-panel">
          <div className="products-toolbar">
            <div className="products-search">
              <Search size={19} />

              <input
                type="text"
                placeholder="Search products..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="All">All Categories</option>

              {categories.map((category) => (
                <option key={category.id} value={String(category.id)}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          <div className="products-table-wrap">
            <table className="products-table">
              <thead>
                <tr>
                  <th>PRODUCT</th>
                  <th>CATEGORY</th>
                  <th>PRICE</th>
                  <th>STATUS</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="5" className="no-products">
                      Loading products...
                    </td>
                  </tr>
                ) : filteredProducts.length > 0 ? (
                  filteredProducts.map((product) => (
                    <tr key={product.id}>
                      <td>
                        <div className="product-name-cell">
                          <div className="product-icon">
                            <Pizza size={21} />
                          </div>

                          <div>
                            <strong>{product.name}</strong>
                            <small>
                              {product.description || "No description"}
                            </small>
                          </div>
                        </div>
                      </td>

                      <td>{product.category_name || "Uncategorized"}</td>

                      <td className="product-price">
                        {Number(product.price).toLocaleString()} ETB
                      </td>

                      <td>
                        <span
                          className={`product-status ${
                            product.is_available
                              ? "available"
                              : "unavailable"
                          }`}
                        >
                          {product.is_available
                            ? "Available"
                            : "Unavailable"}
                        </span>
                      </td>

                      <td>
                        <div className="product-actions">
                          <button
                            type="button"
                            className="availability-btn"
                            title="Toggle availability"
                            onClick={() => toggleAvailability(product)}
                          >
                            {product.is_available ? (
                              <EyeOff size={17} />
                            ) : (
                              <Eye size={17} />
                            )}
                          </button>

                          <button
                            type="button"
                            className="edit-product-btn"
                            title="Edit"
                            onClick={() => openEditModal(product)}
                          >
                            <Pencil size={17} />
                          </button>

                          <button
                            type="button"
                            className="delete-product-btn"
                            title="Remove from menu"
                            onClick={() => deleteProduct(product.id)}
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="no-products">
                      No products found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* ADD / EDIT PRODUCT MODAL */}
      {showModal && (
        <div className="product-modal-overlay">
          <div className="product-modal">
            <div className="product-modal-header">
              <div>
                <h2>
                  {editingProduct ? "Edit Product" : "Add New Product"}
                </h2>
                <p>Enter the product information below.</p>
              </div>

              <button
                type="button"
                className="close-product-modal"
                onClick={() => {
                  setShowModal(false);
                  setError("");
                }}
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <label>Product Name</label>
              <input
                required
                value={form.name}
                onChange={(e) =>
                  setForm({ ...form, name: e.target.value })
                }
                placeholder="e.g. Hawaiian Pizza"
              />

              <label>Category</label>
              <select
                required
                value={form.categoryId}
                onChange={(e) =>
                  setForm({ ...form, categoryId: e.target.value })
                }
              >
                <option value="">Select Category</option>

                {categories.map((category) => (
                  <option key={category.id} value={String(category.id)}>
                    {category.name}
                  </option>
                ))}
              </select>

              <label>Price (ETB)</label>
              <input
                required
                type="number"
                min="1"
                step="0.01"
                value={form.price}
                onChange={(e) =>
                  setForm({ ...form, price: e.target.value })
                }
                placeholder="Enter price"
              />

              <label>Description</label>
              <textarea
                required
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                placeholder="Describe the product..."
                rows="3"
              />

              <label>Availability</label>
              <select
                value={form.status}
                onChange={(e) =>
                  setForm({ ...form, status: e.target.value })
                }
              >
                <option value="Available">Available</option>
                <option value="Unavailable">Unavailable</option>
              </select>

              {error && (
                <p
                  role="alert"
                  style={{
                    color: "#dc2626",
                    fontSize: "13px",
                    marginTop: "10px",
                  }}
                >
                  {error}
                </p>
              )}

              <div className="product-modal-actions">
                <button
                  type="button"
                  className="cancel-product-btn"
                  onClick={() => {
                    setShowModal(false);
                    setError("");
                  }}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="save-product-btn"
                  disabled={saving || categories.length === 0}
                >
                  {saving
                    ? "Saving..."
                    : editingProduct
                      ? "Save Changes"
                      : "Add Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

export default Products;
