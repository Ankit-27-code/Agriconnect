
import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";

type Product = {
  id: number;
  name: string;
  category: string;
  price: number;
  unit: string;
  location: string;
  farmer: string;
  image: string;
  quantity: number;
};

type OrderStatus = "Pending" | "Accepted" | "Rejected" | "Completed";

type Order = {
  id: number;
  product: Product;
  status: OrderStatus;
};

type Profile = {
  farmName: string;
  farmLocation: string;
  phone: string;
  cropTypes: string;
};

const initialProducts: Product[] = [
  {
    id: 1, name: "Fresh Tomatoes", category: "Vegetables",
    price: 25, unit: "kg", location: "Nashik, Maharashtra",
    farmer: "Rajesh Kumar",
    image: "https://images.unsplash.com/photo-1546094096-0df4bcaaa337?w=700",
    quantity: 500,
  },
  {
    id: 2, name: "Organic Potatoes", category: "Vegetables",
    price: 30, unit: "kg", location: "Agra, Uttar Pradesh",
    farmer: "Amit Singh",
    image: "https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=700",
    quantity: 800,
  },
  {
    id: 3, name: "Premium Wheat", category: "Grains",
    price: 28, unit: "kg", location: "Punjab, India",
    farmer: "Gurpreet Singh",
    image: "https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=700",
    quantity: 1200,
  },
  {
    id: 4, name: "Fresh Rice", category: "Grains",
    price: 45, unit: "kg", location: "Bhubaneswar, Odisha",
    farmer: "Suresh Das",
    image: "https://images.unsplash.com/photo-1586201375761-83865001e31c?w=700",
    quantity: 650,
  },
  {
    id: 5, name: "Sweet Mangoes", category: "Fruits",
    price: 60, unit: "kg", location: "Ratnagiri, Maharashtra",
    farmer: "Vijay Patil",
    image: "https://images.unsplash.com/photo-1553279768-865429fa0078?w=700",
    quantity: 300,
  },
  {
    id: 6, name: "Fresh Onions", category: "Vegetables",
    price: 22, unit: "kg", location: "Nashik, Maharashtra",
    farmer: "Ramesh Yadav",
    image: "https://images.unsplash.com/photo-1508747703725-719777637510?w=700",
    quantity: 900,
  },
];

const categories = ["All", "Vegetables", "Fruits", "Grains"];

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const saved = localStorage.getItem(key);
    return saved ? (JSON.parse(saved) as T) : fallback;
  } catch {
    return fallback;
  }
}

function App() {
  const [products, setProducts] = useState<Product[]>(() =>
    loadFromStorage<Product[]>("agriconnect-products", initialProducts)
  );

  const [cart, setCart] = useState<Product[]>(() =>
    loadFromStorage<Product[]>("agriconnect-cart", [])
  );

  const [orders, setOrders] = useState<Order[]>(() =>
    loadFromStorage<Order[]>("agriconnect-orders", [])
  );

  const [profile, setProfile] = useState<Profile>(() =>
    loadFromStorage<Profile>("agriconnect-profile", {
      farmName: "",
      farmLocation: "",
      phone: "",
      cropTypes: "",
    })
  );

  const [profileSaved, setProfileSaved] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [page, setPage] = useState("Home");
  const [authMode, setAuthMode] = useState("Login");
  const [userRole, setUserRole] = useState("Farmer");
  const [userEmail, setUserEmail] = useState("");
  const [userPassword, setUserPassword] = useState("");
  const [userName, setUserName] = useState("");
  const [notice, setNotice] = useState("");

  const [form, setForm] = useState({
    name: "",
    category: "Vegetables",
    price: "",
    quantity: "",
    location: "",
    farmer: "",
    image: "",
  });

  // Save application data in browser Local Storage.
  useEffect(() => {
    localStorage.setItem("agriconnect-products", JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem("agriconnect-cart", JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem("agriconnect-orders", JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem("agriconnect-profile", JSON.stringify(profile));
  }, [profile]);

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const term = search.trim().toLowerCase();
      const matchesSearch =
        product.name.toLowerCase().includes(term) ||
        product.location.toLowerCase().includes(term) ||
        product.farmer.toLowerCase().includes(term);

      const matchesCategory =
        category === "All" || product.category === category;

      return matchesSearch && matchesCategory;
    });
  }, [products, search, category]);

  function showNotice(message: string) {
    setNotice(message);
    window.setTimeout(() => {
      setNotice((current) => current === message ? "" : current);
    }, 3000);
  }

  function navigate(nextPage: string) {
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function addToCart(product: Product) {
    const current = products.find((item) => item.id === product.id);

    if (!current || current.quantity <= 0) {
      showNotice("Sorry, this product is out of stock.");
      return;
    }

    const alreadyInCart = cart.filter((item) => item.id === product.id).length;

    if (alreadyInCart >= current.quantity) {
      showNotice("You have already selected all available stock.");
      return;
    }

    setCart((previous) => [...previous, { ...current }]);
    showNotice(`${current.name} added to your shopping list.`);
  }

  function placeOrder(product: Product, index: number) {
    const current = products.find((item) => item.id === product.id);

    if (!current || current.quantity <= 0) {
      showNotice("Sorry, this product is out of stock.");
      return;
    }

    const newOrder: Order = {
      id: Date.now(),
      product: { ...current },
      status: "Pending",
    };

    setOrders((previous) => [newOrder, ...previous]);

    setProducts((previous) =>
      previous.map((item) =>
        item.id === current.id
          ? { ...item, quantity: item.quantity - 1 }
          : item
      )
    );

    setCart((previous) => previous.filter((_, i) => i !== index));

    showNotice("Order placed successfully!");
    navigate("Orders");
  }

  function updateOrderStatus(id: number, status: OrderStatus) {
    const selectedOrder = orders.find((order) => order.id === id);

    if (!selectedOrder) return;

    // Restore one unit of stock if a pending order is rejected.
    if (status === "Rejected" && selectedOrder.status === "Pending") {
      setProducts((previous) =>
        previous.map((item) =>
          item.id === selectedOrder.product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      );
    }

    setOrders((previous) =>
      previous.map((order) =>
        order.id === id ? { ...order, status } : order
      )
    );

    showNotice(`Order ${status.toLowerCase()} successfully!`);
  }

  function resetForm() {
    setEditingId(null);
    setForm({
      name: "",
      category: "Vegetables",
      price: "",
      quantity: "",
      location: "",
      farmer: "",
      image: "",
    });
  }

  function saveProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const price = Number(form.price);
    const quantity = Number(form.quantity);

    if (!form.name.trim() || !form.location.trim() || !form.farmer.trim()) {
      showNotice("Please complete all required fields.");
      return;
    }

    if (!Number.isFinite(price) || price <= 0) {
      showNotice("Please enter a valid price greater than zero.");
      return;
    }

    if (!Number.isInteger(quantity) || quantity < 0) {
      showNotice("Please enter a valid whole-number quantity.");
      return;
    }

    if (editingId !== null) {
      setProducts((previous) =>
        previous.map((product) =>
          product.id === editingId
            ? {
                ...product,
                name: form.name.trim(),
                category: form.category,
                price,
                quantity,
                location: form.location.trim(),
                farmer: form.farmer.trim(),
                image: form.image.trim() || product.image,
              }
            : product
        )
      );

      showNotice("Product updated successfully!");
    } else {
      const newProduct: Product = {
        id: Date.now(),
        name: form.name.trim(),
        category: form.category,
        price,
        unit: "kg",
        location: form.location.trim(),
        farmer: form.farmer.trim(),
        image:
          form.image.trim() ||
          "https://images.unsplash.com/photo-1540420773420-3366772f4999?w=700",
        quantity,
      };

      setProducts((previous) => [newProduct, ...previous]);
      showNotice("Product added successfully!");
    }

    resetForm();
    navigate("Farmer");
  }

  function editProduct(product: Product) {
    setForm({
      name: product.name,
      category: product.category,
      price: String(product.price),
      quantity: String(product.quantity),
      location: product.location,
      farmer: product.farmer,
      image: product.image,
    });

    setEditingId(product.id);
    navigate("Farmer");
  }

  function deleteProduct(id: number) {
    if (!window.confirm("Are you sure you want to delete this product?")) {
      return;
    }

    setProducts((previous) => previous.filter((item) => item.id !== id));
    setCart((previous) => previous.filter((item) => item.id !== id));
    showNotice("Product deleted successfully!");
  }

  function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!/^[0-9]{10}$/.test(profile.phone)) {
      showNotice("Enter a valid 10-digit contact number.");
      return;
    }

    setProfileSaved(true);
    showNotice("Profile saved in this browser!");
  }

  function handleAuth(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (authMode === "Register" && !userName.trim()) {
      showNotice("Please enter your full name.");
      return;
    }

    showNotice("Demo only: Connect a backend to enable real authentication.");
  }

  const totalStock = products.reduce(
    (sum, product) => sum + product.quantity,
    0
  );

  const cartTotal = cart.reduce(
    (sum, product) => sum + product.price,
    0
  );

  return (
    <div className="app">
      <header className="navbar">
        <div className="nav-inner">
          <button className="brand" onClick={() => navigate("Home")}>
            <span className="brand-icon">🌱</span>
            Agri<span>Connect</span>
          </button>

          <nav>
            {["Home", "Marketplace", "Farmer", "Buyer", "Orders", "Profile", "Login"].map((item) => (
              <button
                key={item}
                className={page === item ? "nav-link active" : "nav-link"}
                onClick={() => navigate(item)}
              >
                {item === "Farmer" ? "Farmer Dashboard" :
                  item === "Buyer" ? "Buyer Dashboard" :
                  item === "Orders" ? "My Orders" : item}
              </button>
            ))}
          </nav>

          <button className="cart-button" onClick={() => navigate("Buyer")}>
            🛒 My List ({cart.length})
          </button>
        </div>
      </header>

      {notice && <div className="notice" role="status">{notice}</div>}

      <main>
        {page === "Login" && (
          <section className="auth-section">
            <div className="auth-card">
              <div className="auth-icon">🌱</div>
              <h1>{authMode === "Login" ? "Welcome Back!" : "Join AgriConnect"}</h1>
              <p>Connect with India's agricultural community.</p>

              <div className="auth-tabs">
                <button type="button" onClick={() => setAuthMode("Login")}>Login</button>
                <button type="button" onClick={() => setAuthMode("Register")}>Register</button>
              </div>

              <form onSubmit={handleAuth}>
                {authMode === "Register" && (
                  <label>
                    Full Name
                    <input required value={userName} onChange={(e) => setUserName(e.target.value)} placeholder="Enter your name" />
                  </label>
                )}

                <label>
                  Email Address
                  <input type="email" required value={userEmail} onChange={(e) => setUserEmail(e.target.value)} placeholder="Enter your email" />
                </label>

                <label>
                  Password
                  <input type="password" required minLength={6} value={userPassword} onChange={(e) => setUserPassword(e.target.value)} placeholder="At least 6 characters" />
                </label>

                {authMode === "Register" && (
                  <label>
                    Register as
                    <select value={userRole} onChange={(e) => setUserRole(e.target.value)}>
                      <option value="Farmer">Farmer</option>
                      <option value="Buyer">Buyer</option>
                    </select>
                  </label>
                )}

                <button className="primary-button auth-submit" type="submit">
                  {authMode === "Login" ? "Login" : "Create Account"}
                </button>
              </form>

              <p className="auth-switch">Demo authentication only. Backend integration is pending.</p>
            </div>
          </section>
        )}

        {page === "Profile" && (
          <section className="auth-section">
            <div className="auth-card">
              <h2>Farmer Profile</h2>
              <p>Manage your farm information.</p>

              <form onSubmit={saveProfile}>
                <label>
                  Farm Name
                  <input required value={profile.farmName} onChange={(e) => setProfile({ ...profile, farmName: e.target.value })} placeholder="Farm name" />
                </label>

                <label>
                  Village, District, State
                  <input required value={profile.farmLocation} onChange={(e) => setProfile({ ...profile, farmLocation: e.target.value })} placeholder="Your location" />
                </label>

                <label>
                  Contact Number
                  <input required type="tel" inputMode="numeric" maxLength={10} pattern="[0-9]{10}" value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value.replace(/\D/g, "").slice(0, 10) })} placeholder="10-digit mobile number" />
                </label>

                <label>
                  Crops Grown
                  <input required value={profile.cropTypes} onChange={(e) => setProfile({ ...profile, cropTypes: e.target.value })} placeholder="Rice, Wheat, Vegetables" />
                </label>

                <button type="submit" className="primary-button auth-submit">Save Profile</button>
              </form>

              {profileSaved && <p className="success-message">Your profile is saved in this browser.</p>}
            </div>
          </section>
        )}

        {page === "Home" && (
          <>
            <section className="hero">
              <div className="hero-content">
                <span className="eyebrow">🌾 FARM FRESH. DIRECT FROM FARMERS.</span>
                <h1>Connecting Farmers.<br />Empowering <span>Buyers.</span></h1>
                <p>
                  Discover fresh agricultural products directly from farmers
                  across India. Better prices, trusted connections and a
                  stronger farming community.
                </p>

                <div className="hero-actions">
                  <button className="primary-button" onClick={() => navigate("Marketplace")}>Explore Marketplace →</button>
                  <button className="secondary-button" onClick={() => navigate("Farmer")}>Sell Your Produce</button>
                </div>

                <div className="hero-stats">
                  <div><strong>100%</strong><small>Farm focused</small></div>
                  <div><strong>Direct</strong><small>Farmer connection</small></div>
                  <div><strong>India</strong><small>Wide marketplace</small></div>
                </div>
              </div>

              <div className="hero-image">
                <img src="https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=1100" alt="Green agricultural farmland" />
                <div className="floating-card">
                  <span>🌿</span>
                  <div><strong>Fresh from farms</strong><small>Supporting Indian farmers</small></div>
                </div>
              </div>
            </section>

            <section className="features section">
              <div className="section-heading">
                <span className="eyebrow">WHY AGRICONNECT?</span>
                <h2>A better way to trade agriculture</h2>
                <p>Simple tools for farmers and buyers.</p>
              </div>

              <div className="feature-grid">
                <article className="feature-card"><span>👨‍🌾</span><h3>For Farmers</h3><p>Showcase your produce and manage product listings.</p></article>
                <article className="feature-card"><span>🛍️</span><h3>For Buyers</h3><p>Explore fresh products and compare available prices.</p></article>
                <article className="feature-card"><span>🤝</span><h3>Direct Connection</h3><p>Discover opportunities to connect farmers and buyers.</p></article>
              </div>
            </section>

            <ProductSection products={products.slice(0, 3)} onAdd={addToCart} onView={() => navigate("Marketplace")} />
          </>
        )}

        {page === "Marketplace" && (
          <section className="section marketplace">
            <div className="section-heading">
              <span className="eyebrow">EXPLORE PRODUCTS</span>
              <h1>Fresh from Indian farms</h1>
              <p>Discover agricultural products from different regions.</p>
            </div>

            <div className="search-box">
              <span>🔍</span>
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search crops, farmers or locations..." />
            </div>

            <div className="filters">
              {categories.map((item) => (
                <button key={item} onClick={() => setCategory(item)} className={category === item ? "filter active-filter" : "filter"}>{item}</button>
              ))}
            </div>

            <div className="product-grid">
              {filteredProducts.map((product) => <ProductCard key={product.id} product={product} onAdd={addToCart} />)}
            </div>

            {filteredProducts.length === 0 && (
              <div className="empty-state"><span>🔎</span><h3>No products found</h3><p>Try another search or category.</p></div>
            )}
          </section>
        )}

        {page === "Farmer" && (
          <section className="section dashboard">
            <div className="section-heading left-heading">
              <span className="eyebrow">FARMER PANEL</span>
              <h1>Farmer Dashboard</h1>
              <p>Manage your agricultural product listings.</p>
            </div>

            <div className="stats-grid">
              <Stat title="Total Listings" value={String(products.length)} icon="🌾" />
              <Stat title="Available Stock" value={`${totalStock} kg`} icon="📦" />
              <Stat title="Product Categories" value="3" icon="🥬" />
            </div>

            <div className="form-panel">
              <h2>{editingId !== null ? "✏️ Edit Product" : "➕ Add a new product"}</h2>
              <p>Enter your produce details below.</p>

              <form onSubmit={saveProduct} className="product-form">
                <label>
                  Product name
                  <input required maxLength={60} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Example: Fresh Tomatoes" />
                </label>

                <label>
                  Category
                  <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                    <option>Vegetables</option><option>Fruits</option><option>Grains</option>
                  </select>
                </label>

                <label>
                  Price per kg (₹)
                  <input type="number" min="0.01" step="0.01" required value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="Enter price" />
                </label>

                <label>
                  Quantity (kg)
                  <input type="number" min="0" step="1" required value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} placeholder="Available quantity" />
                </label>

                <label>
                  Farmer name
                  <input required maxLength={60} value={form.farmer} onChange={(e) => setForm({ ...form, farmer: e.target.value })} placeholder="Your name" />
                </label>

                <label>
                  Location
                  <input required maxLength={100} value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="City, State" />
                </label>

                <label className="full-field">
                  Product image URL (optional)
                  <input type="url" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} placeholder="Paste an image URL" />
                </label>

                <button className="primary-button full-field" type="submit">{editingId !== null ? "Update Product" : "Add Product"}</button>

                {editingId !== null && (
                  <button type="button" className="secondary-button full-field" onClick={resetForm}>Cancel Editing</button>
                )}
              </form>
            </div>

            <div className="form-panel">
              <h2>📦 Manage Your Products</h2>
              <p>Edit or remove your product listings.</p>

              {products.length === 0 ? <p>No products available.</p> : products.map((product) => (
                <div className="cart-item" key={product.id}>
                  <img src={product.image} alt={product.name} />
                  <div className="cart-info">
                    <strong>{product.name}</strong>
                    <small>{product.quantity} kg available</small>
                    <small>₹{product.price}/{product.unit}</small>
                  </div>
                  <button className="secondary-button" onClick={() => editProduct(product)}>Edit</button>
                  <button className="remove-button" onClick={() => deleteProduct(product.id)}>Delete</button>
                </div>
              ))}
            </div>

            <div className="form-panel">
              <h2>📋 Incoming Orders</h2>
              <p>Review purchase requests from buyers.</p>

              {orders.length === 0 ? <p>No incoming orders yet.</p> : orders.map((order) => (
                <div className="cart-item" key={order.id}>
                  <img src={order.product.image} alt={order.product.name} />
                  <div className="cart-info">
                    <strong>{order.product.name}</strong>
                    <small>Farmer: {order.product.farmer}</small>
                    <small>₹{order.product.price}/{order.product.unit}</small>
                    <small>Status: <strong>{order.status}</strong></small>
                  </div>

                  {order.status === "Pending" && (
                    <>
                      <button className="primary-button" onClick={() => updateOrderStatus(order.id, "Accepted")}>Accept</button>
                      <button className="remove-button" onClick={() => updateOrderStatus(order.id, "Rejected")}>Reject</button>
                    </>
                  )}

                  {order.status === "Accepted" && (
                    <button className="primary-button" onClick={() => updateOrderStatus(order.id, "Completed")}>Complete</button>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {page === "Buyer" && (
          <section className="section dashboard">
            <div className="section-heading left-heading">
              <span className="eyebrow">BUYER PANEL</span>
              <h1>Buyer Dashboard</h1>
              <p>Manage your selected agricultural products.</p>
            </div>

            <div className="stats-grid">
              <Stat title="Selected Products" value={String(cart.length)} icon="🛒" />
              <Stat title="Estimated Total" value={`₹${cartTotal}`} icon="💰" />
              <Stat title="Marketplace Items" value={String(products.length)} icon="🌱" />
            </div>

            <div className="form-panel">
              <h2>Your shopping list</h2>

              {cart.length === 0 ? (
                <div className="empty-state">
                  <span>🛒</span><h3>Your list is empty</h3>
                  <p>Explore the marketplace to select products.</p>
                  <button className="primary-button" onClick={() => navigate("Marketplace")}>Browse Products</button>
                </div>
              ) : (
                <>
                  {cart.map((product, index) => (
                    <div className="cart-item" key={`${product.id}-${index}`}>
                      <img src={product.image} alt={product.name} />
                      <div className="cart-info"><strong>{product.name}</strong><small>{product.location}</small></div>
                      <strong>₹{product.price}/{product.unit}</strong>
                      <button className="primary-button" onClick={() => placeOrder(product, index)}>Place Order</button>
                      <button className="remove-button" onClick={() => setCart((previous) => previous.filter((_, i) => i !== index))}>Remove</button>
                    </div>
                  ))}
                  <div className="cart-total">Estimated total: ₹{cartTotal}</div>
                  <p className="disclaimer">Each selection represents one kg. This is a demonstration shopping list; real orders and payments are not connected.</p>
                </>
              )}
            </div>

            <div className="form-panel">
              <h2>📦 My Orders</h2>
              <p>Track your purchase requests.</p>
              {orders.length === 0 ? <p>You haven't placed any orders yet.</p> : orders.map((order) => (
                <OrderItem key={order.id} order={order} />
              ))}
            </div>
          </section>
        )}

        {page === "Orders" && (
          <section className="section dashboard">
            <div className="section-heading left-heading">
              <span className="eyebrow">ORDER MANAGEMENT</span>
              <h1>My Orders</h1>
              <p>Track your purchase requests and order status.</p>
            </div>

            {orders.length === 0 ? (
              <div className="empty-state">
                <span>📦</span><h3>No orders yet</h3>
                <p>Your purchase requests will appear here.</p>
                <button className="primary-button" onClick={() => navigate("Marketplace")}>Explore Marketplace</button>
              </div>
            ) : orders.map((order) => <OrderItem key={order.id} order={order} />)}
          </section>
        )}
      </main>

      <footer className="footer">
        <div className="footer-brand">🌱 AgriConnect</div>
        <p>Connecting Indian farmers and buyers through technology.</p>
        <small>Portfolio project · Frontend demonstration · 2026</small>
      </footer>
    </div>
  );
}

function OrderItem({ order }: { order: Order }) {
  return (
    <div className="cart-item">
      <img src={order.product.image} alt={order.product.name} />
      <div className="cart-info">
        <strong>{order.product.name}</strong>
        <small>Farmer: {order.product.farmer}</small>
        <small>Price: ₹{order.product.price}/{order.product.unit}</small>
        <small>Order ID: {order.id}</small>
        <strong className={`order-status status-${order.status.toLowerCase()}`}>
          Status: {order.status}
        </strong>
      </div>
    </div>
  );
}

function ProductSection({
  products, onAdd, onView,
}: {
  products: Product[];
  onAdd: (product: Product) => void;
  onView: () => void;
}) {
  return (
    <section className="section">
      <div className="section-heading">
        <span className="eyebrow">FRESH PICKS</span>
        <h2>Popular farm products</h2>
        <p>Explore some of the available listings.</p>
      </div>

      <div className="product-grid">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} onAdd={onAdd} />
        ))}
      </div>

      <div className="center-button">
        <button className="secondary-button" onClick={onView}>View all products →</button>
      </div>
    </section>
  );
}

function ProductCard({
  product, onAdd,
}: {
  product: Product;
  onAdd: (product: Product) => void;
}) {
  return (
    <article className="product-card">
      <div className="product-image">
        <img src={product.image} alt={product.name} loading="lazy" />
        <span className="product-category">{product.category}</span>
      </div>

      <div className="product-content">
        <h3>{product.name}</h3>
        <p className="product-location">📍 {product.location}</p>
        <p className="farmer-name">👨‍🌾 {product.farmer}</p>

        <div className="product-bottom">
          <div><strong>₹{product.price}</strong><small> / {product.unit}</small></div>
          <button disabled={product.quantity <= 0} onClick={() => onAdd(product)}>
            {product.quantity <= 0 ? "Out of stock" : "+ Add"}
          </button>
        </div>

        <small className="stock">Available: {product.quantity} kg</small>
      </div>
    </article>
  );
}

function Stat({
  title, value, icon,
}: {
  title: string;
  value: string;
  icon: string;
}) {
  return (
    <article className="stat-card">
      <span>{icon}</span>
      <div><small>{title}</small><h2>{value}</h2></div>
    </article>
  );
}

export default App;
