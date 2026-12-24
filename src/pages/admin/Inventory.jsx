
import { useEffect, useState } from "react";
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  X,
  Package,
  AlertTriangle,
  CheckCircle,
  DollarSign,
} from "lucide-react";

import api from "../../services/api";
import "./Inventory.css";

const initialForm = {
  name: "",
  category: "Dairy",
  quantity_in_stock: "0",
  unit: "kg",
  minimum_stock: "0",
  cost_per_unit: "0",
};

function Inventory() {
  const [items, setItems] = useState([]);
  const [summary, setSummary] = useState({
    total_ingredients: 0,
    low_stock_count: 0,
    out_of_stock_count: 0,
    total_inventory_value: 0,
  });

  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(initialForm);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchIngredients = async () => {
    try {
      const response = await api.get("/admin/inventory/ingredients");

      const ingredients = (response.data.ingredients || []).map((item) => ({
        ...item,
        category: item.category || "Other",
        quantity_in_stock: Number(item.quantity_in_stock) || 0,
        minimum_stock: Number(item.minimum_stock) || 0,
        cost_per_unit: Number(item.cost_per_unit) || 0,
      }));

      setItems(ingredients);
      setError("");
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to load inventory items."
      );
    }
  };

  const fetchSummary = async () => {
    try {
      const response = await api.get("/admin/inventory/summary");

      setSummary({
        total_ingredients:
          Number(response.data.summary?.total_ingredients) || 0,
        low_stock_count:
          Number(response.data.summary?.low_stock_count) || 0,
        out_of_stock_count:
          Number(response.data.summary?.out_of_stock_count) || 0,
        total_inventory_value:
          Number(response.data.summary?.total_inventory_value) || 0,
      });
    } catch (err) {
      console.error("Failed to load inventory summary:", err);
    }
  };

  const loadInventory = async () => {
    setLoading(true);
    await Promise.all([fetchIngredients(), fetchSummary()]);
    setLoading(false);
  };

  useEffect(() => {
    loadInventory();
  }, []);

  const lowStock = items.filter(
    (item) => item.quantity_in_stock > 0 &&
      item.quantity_in_stock <= item.minimum_stock
  ).length;

  const healthyStock = items.filter(
    (item) => item.quantity_in_stock > item.minimum_stock
  ).length;

  const outOfStock = items.filter(
    (item) => item.quantity_in_stock <= 0
  ).length;

  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-ET", {
      style: "currency",
      currency: "ETB",
      maximumFractionDigits: 2,
    }).format(Number(amount) || 0);

  const filteredItems = items.filter((item) => {
    const query = search.toLowerCase();

    return (
      item.name.toLowerCase().includes(query) ||
      item.category.toLowerCase().includes(query)
    );
  });

  const handleFormChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const openAddModal = () => {
    setEditingId(null);
    setForm(initialForm);
    setError("");
    setSuccess("");
    setShowModal(true);
  };

  const openEditModal = (item) => {
    setEditingId(item.id);

    setForm({
      name: item.name || "",
      category: item.category || "Other",
      quantity_in_stock: String(item.quantity_in_stock ?? 0),
      unit: item.unit || "kg",
      minimum_stock: String(item.minimum_stock ?? 0),
      cost_per_unit: String(item.cost_per_unit ?? 0),
    });

    setError("");
    setSuccess("");
    setShowModal(true);
  };

  const closeModal = () => {
    if (saving) return;

    setShowModal(false);
    setEditingId(null);
    setForm(initialForm);
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (
      !form.name.trim() ||
      !form.category.trim() ||
      !form.unit.trim()
    ) {
      setError("Please complete all required fields.");
      return;
    }

    const quantity = Number(form.quantity_in_stock);
    const minimum = Number(form.minimum_stock);
    const cost = Number(form.cost_per_unit);

    if (
      !Number.isFinite(quantity) ||
      !Number.isFinite(minimum) ||
      !Number.isFinite(cost) ||
      quantity < 0 ||
      minimum < 0 ||
      cost < 0
    ) {
      setError("Quantity, minimum stock, and cost must be valid non-negative numbers.");
      return;
    }

    const ingredientData = {
      name: form.name.trim(),
      category: form.category.trim(),
      unit: form.unit.trim(),
      quantity_in_stock: quantity,
      minimum_stock: minimum,
      cost_per_unit: cost,
    };

    try {
      setSaving(true);

      if (editingId) {
        await api.put(
          `/admin/inventory/ingredients/${editingId}`,
          ingredientData
        );

        setSuccess("Inventory item updated successfully.");
      } else {
        await api.post(
          "/admin/inventory/ingredients",
          ingredientData
        );

        setSuccess("Inventory item added successfully.");
      }

      setShowModal(false);
      setEditingId(null);
      setForm(initialForm);

      await loadInventory();
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to save inventory item."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to deactivate this inventory item?"
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      await api.delete(`/admin/inventory/ingredients/${id}`);

      setSuccess("Inventory item deactivated successfully.");
      await loadInventory();
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to deactivate inventory item."
      );
    }
  };

  return (
    <div className="inventory-page">
      <div className="page-header">
        <div>
          <h1>Inventory Management</h1>
          <p>Manage ingredients and monitor your restaurant stock.</p>
        </div>

        <button className="primary-btn" onClick={openAddModal}>
          <Plus size={18} />
          Add Ingredient
        </button>
      </div>

      {error && !showModal && (
        <div className="inventory-alert error-alert">{error}</div>
      )}

      {success && !showModal && (
        <div className="inventory-alert success-alert">{success}</div>
      )}

      <div className="inventory-stats">
        <div>
          <Package size={24} />
          <span>Total Ingredients</span>
          <h2>{summary.total_ingredients}</h2>
        </div>

        <div>
          <AlertTriangle size={24} />
          <span>Low Stock</span>
          <h2 className="low-number">{lowStock}</h2>
        </div>

        <div>
          <CheckCircle size={24} />
          <span>Healthy Stock</span>
          <h2 className="healthy-number">{healthyStock}</h2>
        </div>

        <div>
          <DollarSign size={24} />
          <span>Inventory Value</span>
          <h2 className="value-number">
            {formatCurrency(summary.total_inventory_value)}
          </h2>
        </div>
      </div>

      <div className="inventory-toolbar">
        <div className="inventory-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search ingredients or categories..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="inventory-table-container">
        <table className="inventory-table">
          <thead>
            <tr>
              <th>Ingredient</th>
              <th>Category</th>
              <th>Quantity</th>
              <th>Minimum Stock</th>
              <th>Cost / Unit</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="7" className="empty-row">
                  Loading inventory...
                </td>
              </tr>
            ) : filteredItems.length === 0 ? (
              <tr>
                <td colSpan="7" className="empty-row">
                  No inventory items found.
                </td>
              </tr>
            ) : (
              filteredItems.map((item) => {
                const status =
                  item.quantity_in_stock <= 0
                    ? "out"
                    : item.quantity_in_stock <= item.minimum_stock
                      ? "low"
                      : "healthy";

                return (
                  <tr key={item.id}>
                    <td className="ingredient-name">{item.name}</td>
                    <td>{item.category}</td>
                    <td>
                      {item.quantity_in_stock} {item.unit}
                    </td>
                    <td>
                      {item.minimum_stock} {item.unit}
                    </td>
                    <td>{formatCurrency(item.cost_per_unit)}</td>
                    <td>
                      <span className={`stock-status ${status}`}>
                        {status === "out"
                          ? "Out of Stock"
                          : status === "low"
                            ? "Low Stock"
                            : "In Stock"}
                      </span>
                    </td>
                    <td>
                      <div className="inventory-actions">
                        <button
                          className="edit-btn"
                          onClick={() => openEditModal(item)}
                          title="Edit ingredient"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          className="delete-btn"
                          onClick={() => handleDelete(item.id)}
                          title="Deactivate ingredient"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-overlay">
          <div className="inventory-modal">
            <div className="modal-header">
              <h2>{editingId ? "Edit Ingredient" : "Add Ingredient"}</h2>

              <button onClick={closeModal} disabled={saving}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              {error && (
                <div className="inventory-alert error-alert">{error}</div>
              )}

              <div className="form-group">
                <label>Ingredient Name *</label>
                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleFormChange}
                  placeholder="e.g. Mozzarella Cheese"
                  required
                />
              </div>

              <div className="form-group">
                <label>Category *</label>
                <select
                  name="category"
                  value={form.category}
                  onChange={handleFormChange}
                  required
                >
                  <option value="Dairy">Dairy</option>
                  <option value="Meat">Meat</option>
                  <option value="Vegetables">Vegetables</option>
                  <option value="Grains">Grains</option>
                  <option value="Sauces">Sauces</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Quantity *</label>
                  <input
                    type="number"
                    name="quantity_in_stock"
                    min="0"
                    step="0.01"
                    value={form.quantity_in_stock}
                    onChange={handleFormChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Unit *</label>
                  <select
                    name="unit"
                    value={form.unit}
                    onChange={handleFormChange}
                    required
                  >
                    <option value="kg">Kilogram (kg)</option>
                    <option value="g">Gram (g)</option>
                    <option value="L">Liter (L)</option>
                    <option value="ml">Milliliter (ml)</option>
                    <option value="pcs">Pieces (pcs)</option>
                    <option value="pack">Pack</option>
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Minimum Stock *</label>
                  <input
                    type="number"
                    name="minimum_stock"
                    min="0"
                    step="0.01"
                    value={form.minimum_stock}
                    onChange={handleFormChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Cost Per Unit (ETB) *</label>
                  <input
                    type="number"
                    name="cost_per_unit"
                    min="0"
                    step="0.01"
                    value={form.cost_per_unit}
                    onChange={handleFormChange}
                    required
                  />
                </div>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="cancel-btn"
                  onClick={closeModal}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="primary-btn"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingId
                      ? "Update Ingredient"
                      : "Add Ingredient"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Inventory;
