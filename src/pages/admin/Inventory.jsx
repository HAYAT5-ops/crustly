
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  Pizza,
  Users,
  Settings,
  LogOut,
  Search,
  Plus,
  Pencil,
  Trash2,
  X
} from "lucide-react";
import "./Inventory.css";

function Inventory() {
  const [items, setItems] = useState([
    { id: 1, name: "Mozzarella Cheese", category: "Dairy", quantity: 25, unit: "kg", minimum: 10 },
    { id: 2, name: "Tomato Sauce", category: "Sauces", quantity: 8, unit: "liters", minimum: 10 },
    { id: 3, name: "Pepperoni", category: "Meat", quantity: 18, unit: "kg", minimum: 8 },
    { id: 4, name: "Pizza Flour", category: "Bakery", quantity: 45, unit: "kg", minimum: 15 },
    { id: 5, name: "Mushrooms", category: "Vegetables", quantity: 5, unit: "kg", minimum: 8 },
    { id: 6, name: "Cooking Oil", category: "Other", quantity: 20, unit: "liters", minimum: 5 }
  ]);

  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    name: "",
    category: "Dairy",
    quantity: "",
    unit: "kg",
    minimum: ""
  });

  const lowStock = items.filter(item => item.quantity <= item.minimum).length;

  const filteredItems = items.filter(item =>
    item.name.toLowerCase().includes(search.toLowerCase())
  );

  const openAddForm = () => {
    setEditingId(null);
    setForm({ name: "", category: "Dairy", quantity: "", unit: "kg", minimum: "" });
    setShowForm(true);
  };

  const openEditForm = (item) => {
    setEditingId(item.id);
    setForm({
      name: item.name,
      category: item.category,
      quantity: item.quantity,
      unit: item.unit,
      minimum: item.minimum
    });
    setShowForm(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const newItem = {
      id: editingId || Date.now(),
      name: form.name.trim(),
      category: form.category,
      quantity: Number(form.quantity),
      unit: form.unit,
      minimum: Number(form.minimum)
    };

    if (editingId) {
      setItems(current => current.map(item =>
        item.id === editingId ? newItem : item
      ));
    } else {
      setItems(current => [...current, newItem]);
    }

    setShowForm(false);
  };

  const deleteItem = (id) => {
    if (window.confirm("Are you sure you want to delete this item?")) {
      setItems(current => current.filter(item => item.id !== id));
    }
  };

  return (
    <div className="inventory-page">
      <aside className="admin-sidebar">
        <Link to="/" className="admin-brand">🍕 Crustly<span>.</span></Link>
        <p className="sidebar-label">MAIN MENU</p>
        <nav>
          <Link to="/admin/dashboard" className="admin-nav-link"><LayoutDashboard size={19} /> Dashboard</Link>
          <Link to="/admin/orders" className="admin-nav-link"><ShoppingBag size={19} /> Orders</Link>
          <Link to="/admin/inventory" className="admin-nav-link active"><Package size={19} /> Inventory</Link>
          <Link to="/admin/products" className="admin-nav-link"><Pizza size={19} /> Products</Link>
          <Link to="/admin/customers" className="admin-nav-link"><Users size={19} /> Customers</Link>
          <a href="#settings" className="admin-nav-link"><Settings size={19} /> Settings</a>
        </nav>
        <Link to="/admin/login" className="admin-logout"><LogOut size={19} /> Sign Out</Link>
      </aside>

      <main className="inventory-main">
        <header className="inventory-header">
          <div>
            <h1>Inventory Management</h1>
            <p>Track and manage your restaurant ingredients.</p>
          </div>
          <button className="add-inventory-button" onClick={openAddForm}>
            <Plus size={18} /> Add Item
          </button>
        </header>

        <section className="inventory-stats">
          <div><span>Total Items</span><h2>{items.length}</h2></div>
          <div><span>Low Stock Items</span><h2 className="low-number">{lowStock}</h2></div>
          <div><span>Healthy Stock</span><h2 className="healthy-number">{items.length - lowStock}</h2></div>
        </section>

        <section className="inventory-content">
          <div className="inventory-toolbar">
            <h2>Ingredient Stock</h2>
            <div className="inventory-search">
              <Search size={17} />
              <input
                placeholder="Search ingredients..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="inventory-table-wrapper">
            <table className="inventory-table">
              <thead>
                <tr>
                  <th>INGREDIENT</th>
                  <th>CATEGORY</th>
                  <th>QUANTITY</th>
                  <th>MINIMUM STOCK</th>
                  <th>STOCK STATUS</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {filteredItems.map(item => {
                  const isLow = item.quantity <= item.minimum;

                  return (
                    <tr key={item.id}>
                      <td><strong>{item.name}</strong></td>
                      <td>{item.category}</td>
                      <td>{item.quantity} {item.unit}</td>
                      <td>{item.minimum} {item.unit}</td>
                      <td>
                        <span className={`stock-status ${isLow ? "low" : "healthy"}`}>
                          {isLow ? "Low Stock" : "In Stock"}
                        </span>
                      </td>
                      <td>
                        <div className="inventory-actions">
                          <button onClick={() => openEditForm(item)} title="Edit">
                            <Pencil size={16} />
                          </button>
                          <button onClick={() => deleteItem(item.id)} title="Delete">
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {filteredItems.length === 0 && (
                  <tr><td colSpan="6" className="empty-inventory">No ingredients found.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        {showForm && (
          <div className="inventory-modal-overlay">
            <div className="inventory-modal">
              <div className="inventory-modal-heading">
                <h2>{editingId ? "Edit Ingredient" : "Add New Ingredient"}</h2>
                <button onClick={() => setShowForm(false)}><X size={20} /></button>
              </div>

              <form onSubmit={handleSubmit}>
                <label>Ingredient Name</label>
                <input
                  required
                  value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Mozzarella Cheese"
                />

                <label>Category</label>
                <select
                  value={form.category}
                  onChange={e => setForm({ ...form, category: e.target.value })}
                >
                  <option>Dairy</option>
                  <option>Meat</option>
                  <option>Vegetables</option>
                  <option>Sauces</option>
                  <option>Bakery</option>
                  <option>Other</option>
                </select>

                <div className="inventory-form-row">
                  <div>
                    <label>Quantity</label>
                    <input
                      required
                      type="number"
                      min="0"
                      step="0.01"
                      value={form.quantity}
                      onChange={e => setForm({ ...form, quantity: e.target.value })}
                    />
                  </div>
                  <div>
                    <label>Unit</label>
                    <select
                      value={form.unit}
                      onChange={e => setForm({ ...form, unit: e.target.value })}
                    >
                      <option>kg</option>
                      <option>liters</option>
                      <option>pieces</option>
                      <option>grams</option>
                      <option>boxes</option>
                    </select>
                  </div>
                </div>

                <label>Minimum Stock Level</label>
                <input
                  required
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.minimum}
                  onChange={e => setForm({ ...form, minimum: e.target.value })}
                />

                <button type="submit" className="save-inventory-button">
                  {editingId ? "Save Changes" : "Add Ingredient"}
                </button>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default Inventory;
