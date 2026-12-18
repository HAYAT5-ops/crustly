
import { useState } from "react";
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
  X,
  Eye,
  EyeOff,
} from "lucide-react";
import "./Products.css";

const initialProducts = [
  { id: 1, name: "Margherita Pizza", category: "Classic", price: 450, status: "Available", description: "Fresh mozzarella, tomato sauce and basil." },
  { id: 2, name: "Pepperoni Pizza", category: "Classic", price: 550, status: "Available", description: "Pepperoni, mozzarella and tomato sauce." },
  { id: 3, name: "BBQ Chicken Pizza", category: "Specialty", price: 650, status: "Available", description: "Grilled chicken, BBQ sauce and cheese." },
  { id: 4, name: "Veggie Supreme", category: "Vegetarian", price: 500, status: "Unavailable", description: "Fresh vegetables and mozzarella." },
  { id: 5, name: "Four Cheese Pizza", category: "Specialty", price: 700, status: "Available", description: "A delicious blend of four cheeses." },
];

function Products() {
  const [products, setProducts] = useState(initialProducts);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  const [form, setForm] = useState({
    name: "",
    category: "Classic",
    price: "",
    description: "",
    status: "Available",
  });

  const filteredProducts = products.filter((product) => {
    const matchesSearch = product.name.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = categoryFilter === "All" || product.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const openAddModal = () => {
    setEditingProduct(null);
    setForm({
      name: "",
      category: "Classic",
      price: "",
      description: "",
      status: "Available",
    });
    setShowModal(true);
  };

  const openEditModal = (product) => {
    setEditingProduct(product);
    setForm({
      name: product.name,
      category: product.category,
      price: product.price,
      description: product.description,
      status: product.status,
    });
    setShowModal(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const productData = {
      ...form,
      price: Number(form.price),
    };

    if (editingProduct) {
      setProducts(products.map((product) =>
        product.id === editingProduct.id
          ? { ...product, ...productData }
          : product
      ));
    } else {
      setProducts([
        ...products,
        { id: Date.now(), ...productData },
      ]);
    }

    setShowModal(false);
  };

  const deleteProduct = (id) => {
    if (window.confirm("Are you sure you want to delete this product?")) {
      setProducts(products.filter((product) => product.id !== id));
    }
  };

  const toggleAvailability = (id) => {
    setProducts(products.map((product) =>
      product.id === id
        ? {
            ...product,
            status: product.status === "Available" ? "Unavailable" : "Available",
          }
        : product
    ));
  };

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <Pizza size={27} />
          <span>Crustly Admin</span>
        </div>

        <p className="sidebar-label">MAIN MENU</p>

        <nav className="admin-nav">
          <a href="/admin/dashboard" className="admin-nav-link"><LayoutDashboard size={19} /> Dashboard</a>
          <a href="/admin/orders" className="admin-nav-link"><ShoppingBag size={19} /> Orders</a>
          <a href="/admin/products" className="admin-nav-link active"><Pizza size={19} /> Products</a>
          <a href="/admin/inventory" className="admin-nav-link"><Package size={19} /> Inventory</a>
          <a href="/admin/customers" className="admin-nav-link"><Users size={19} /> Customers</a>
          <a href="#" className="admin-nav-link"><Settings size={19} /> Settings</a>
        </nav>

        <a href="/admin/login" className="admin-logout"><LogOut size={19} /> Sign Out</a>
      </aside>

      <main className="admin-main products-main">
        <header className="products-header">
          <div>
            <h1>Products Management</h1>
            <p>Manage your pizza menu and product availability.</p>
          </div>
          <button className="add-product-btn" onClick={openAddModal}>
            <Plus size={19} /> Add Product
          </button>
        </header>

        <section className="products-stats">
          <div className="product-stat-card">
            <span>Total Products</span>
            <h2>{products.length}</h2>
          </div>
          <div className="product-stat-card">
            <span>Available</span>
            <h2>{products.filter((p) => p.status === "Available").length}</h2>
          </div>
          <div className="product-stat-card">
            <span>Unavailable</span>
            <h2>{products.filter((p) => p.status === "Unavailable").length}</h2>
          </div>
        </section>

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
              <option value="Classic">Classic</option>
              <option value="Specialty">Specialty</option>
              <option value="Vegetarian">Vegetarian</option>
              <option value="Sides">Sides</option>
              <option value="Drinks">Drinks</option>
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
                {filteredProducts.length > 0 ? (
                  filteredProducts.map((product) => (
                    <tr key={product.id}>
                      <td>
                        <div className="product-name-cell">
                          <div className="product-icon"><Pizza size={21} /></div>
                          <div>
                            <strong>{product.name}</strong>
                            <small>{product.description}</small>
                          </div>
                        </div>
                      </td>
                      <td>{product.category}</td>
                      <td className="product-price">{product.price.toLocaleString()} ETB</td>
                      <td>
                        <span className={`product-status ${product.status === "Available" ? "available" : "unavailable"}`}>
                          {product.status}
                        </span>
                      </td>
                      <td>
                        <div className="product-actions">
                          <button
                            className="availability-btn"
                            title="Toggle availability"
                            onClick={() => toggleAvailability(product.id)}
                          >
                            {product.status === "Available" ? <EyeOff size={17} /> : <Eye size={17} />}
                          </button>
                          <button className="edit-product-btn" title="Edit" onClick={() => openEditModal(product)}>
                            <Pencil size={17} />
                          </button>
                          <button className="delete-product-btn" title="Delete" onClick={() => deleteProduct(product.id)}>
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="no-products">No products found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>

      {showModal && (
        <div className="product-modal-overlay">
          <div className="product-modal">
            <div className="product-modal-header">
              <div>
                <h2>{editingProduct ? "Edit Product" : "Add New Product"}</h2>
                <p>Enter the product information below.</p>
              </div>
              <button className="close-product-modal" onClick={() => setShowModal(false)}>
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <label>Product Name</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Hawaiian Pizza"
              />

              <label>Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                <option>Classic</option>
                <option>Specialty</option>
                <option>Vegetarian</option>
                <option>Sides</option>
                <option>Drinks</option>
              </select>

              <label>Price (ETB)</label>
              <input
                required
                type="number"
                min="1"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                placeholder="Enter price"
              />

              <label>Description</label>
              <textarea
                required
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Describe the product..."
                rows="3"
              />

              <label>Availability</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              >
                <option>Available</option>
                <option>Unavailable</option>
              </select>

              <div className="product-modal-actions">
                <button type="button" className="cancel-product-btn" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="save-product-btn">
                  {editingProduct ? "Save Changes" : "Add Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Products;
