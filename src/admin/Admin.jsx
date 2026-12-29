import React, { useEffect, useMemo, useState } from "react";
import {
  Link,
  NavLink,
  Routes,
  Route,
  useNavigate,
  useParams,
  useLocation,
} from "react-router-dom";
import {
  LayoutDashboard,
  Package,
  Tags,
  ShoppingBag,
  Users,
  Image,
  Ticket,
  FileText,
  Star,
  Mail,
  Settings,
  LogOut,
  Menu,
  X,
  ChevronRight,
  Plus,
  Edit3,
  Trash2,
  Download,
  Upload,
  ShieldCheck,
  Search,
  RefreshCw,
  Save,
  Archive,
  Check,
  AlertTriangle,
  Eye,
  ArrowLeft,
  Gift,
} from "lucide-react";
import { api, csv, date, download, money, slug } from "../api";
import { imageUrl } from "../imageUrl";
import { useStore } from "../context";
import { Loading, ErrorBox, Empty, Modal } from "../components";
import "../design/prototype.css";
import "../styles.css";
import "../password.css";
import "../admin.css";
import "../admin-fix.css";

const nav = [
  ["Dashboard", "", LayoutDashboard],
  ["Products", "products", Package],
  ["Bulk edit", "bulk-edit", Archive],
  ["Categories", "categories", Tags],
  ["Orders", "orders", ShoppingBag],
  ["Customers", "customers", Users],
  ["Banners", "banners", Image],
  ["Brands", "brands", Tags],
  ["Coupons", "coupons", Ticket],
  ["Gift boxes", "bundles", Gift],
  ["Newsletter", "newsletter", Mail],
  ["Pages", "pages", FileText],
  ["Reviews", "reviews", Star],
  ["Customize", "customize", Settings],
  ["Settings", "settings", Settings],
  ["Team & activity", "team", ShieldCheck],
];
const roleAllows = (role, path) => {
  if (role === 'admin') return true;
  if (role === 'ad_manager') return path === 'settings';
  return ['', 'products', 'bulk-edit', 'categories', 'brands', 'orders'].some((allowed) => path === allowed || (allowed && path.startsWith(`${allowed}/`)));
};
const labels = {
  products: "Products",
  categories: "Categories",
  brands: "Brands",
  banners: "Campaigns",
  coupons: "Coupons",
  pages: "Pages",
  bundles: "Gift boxes",
};
const singular = { bundles: "gift box", categories: "category" };
function adminApi(path, options) {
  return api("/admin" + path, options);
}
export default function Admin() {
  const { user, authReady, setUser, logout, store, refresh, notify } =
    useStore();
  const [open, setOpen] = useState(false);
  const [checking, setChecking] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  useEffect(() => {
    if (authReady && !user) navigate("/account?next=admin", { replace: true });
  }, [authReady, user]);
  useEffect(() => {
    if (!user || user.role === 'customer' || roleAllows(user.role, location.pathname.replace('/admin/', '').replace('/admin', ''))) return;
    navigate(user.role === 'ad_manager' ? '/admin/settings' : '/admin', { replace: true });
  }, [user, location.pathname, navigate]);
  if (!authReady || !store) return <Loading />;
  if (!user) return null;
  if (user.role === "customer")
    return (
      <div className="admin-denied">
        <ShieldCheck size={48} />
        <h1>Store access required</h1>
        <p>
          Sign in with an admin, store manager, or ad manager account to manage
          Beauty & baby.
        </p>
        <Link className="button" to="/account">
          Return to your account
        </Link>
      </div>
    );
  return (
    <div className="admin-shell">
      <aside className={"admin-sidebar " + (open ? "open" : "")}>
        <div className="admin-logo">
          <img src={imageUrl(store.settings.logo)} alt="Beauty & baby" />
          <span>Store admin</span>
          <button onClick={() => setOpen(false)}>
            <X />
          </button>
        </div>
        <nav>
          {nav
            .filter(([, path]) => roleAllows(user.role, path))
            .map(([label, path, Icon]) => (
                <NavLink
                  end={!path}
                  key={path}
                  to={"/admin/" + path}
                  onClick={() => setOpen(false)}
                >
                  <Icon size={18} />
                  <span>{label}</span>
                </NavLink>
              ))}
        </nav>
        <div className="admin-side-bottom">
          <Link to="/" target="_blank">
            View storefront ↗
          </Link>
          <button onClick={() => logout().then(() => { window.location.href = "/"; })}>
            <LogOut size={16} />
            Sign out
          </button>
        </div>
      </aside>
      {open && <div className="admin-shade" onClick={() => setOpen(false)} />}
      <section className="admin-main">
        <header className="admin-topbar">
          <button className="admin-menu" onClick={() => setOpen(true)}>
            <Menu />
          </button>
          <div>
            <small>Beauty & baby</small>
            <b>Store management</b>
          </div>
          <div className="admin-profile">
            <span>{user.name}</span>
            <i>{user.role}</i>
          </div>
        </header>
        <div className="admin-content">
          <Routes>
            <Route index element={<Dashboard />} />
            <Route path="products" element={<ProductList />} />
            <Route path="products/new" element={<ProductEditor />} />
            <Route path="products/:id" element={<ProductEditor />} />
            <Route path="categories" element={<CrudList kind="categories" />} />
            <Route path="brands" element={<CrudList kind="brands" />} />
            <Route path="banners" element={<CrudList kind="banners" />} />
            <Route path="coupons" element={<CrudList kind="coupons" />} />
            <Route path="bundles" element={<CrudList kind="bundles" />} />
            <Route path="pages" element={<CrudList kind="pages" />} />
            <Route path="orders" element={<Orders />} />
            <Route path="customers" element={<Customers />} />
            <Route path="reviews" element={<Reviews />} />
            <Route path="newsletter" element={<Newsletter />} />
            <Route path="settings" element={<StoreSettings />} />
            <Route path="team" element={<Team />} />
            <Route path="*" element={<AdminMissing />} />
          </Routes>
        </div>
      </section>
    </div>
  );
}
function AdminMissing() {
  const location = useLocation();
  if (location.pathname.endsWith("/bulk-edit")) return <ProductList />;
  if (location.pathname.endsWith("/customize")) return <StoreSettings />;
  return (
    <Empty title="That admin screen isn’t here.">
      <Link to="/admin">Return to dashboard</Link>
    </Empty>
  );
}
function AdminTitle({ eyebrow, title, actions, children }) {
  return (
    <div className="admin-title">
      <div>
        <small>{eyebrow || "Store management"}</small>
        <h1>{title}</h1>
        {children}
      </div>
      <div className="admin-actions">{actions}</div>
    </div>
  );
}
function Metric({ label, value, detail, icon: Icon }) {
  return (
    <div className="metric">
      <div>
        <small>{label}</small>
        <b>{value}</b>
        <span>{detail}</span>
      </div>
      <Icon />
    </div>
  );
}
function Dashboard() {
  const [data, setData] = useState(null),
    [error, setError] = useState("");
  const load = () =>
    adminApi("/dashboard")
      .then(setData)
      .catch((e) => setError(e.message));
  useEffect(() => {
    load();
  }, []);
  if (!data)
    return (
      <>
        <AdminTitle title="Good morning." />
        <ErrorBox>{error}</ErrorBox>
        <Loading />
      </>
    );
  const max = Math.max(...data.days.map((d) => d.revenue), 1);
  return (
    <>
      <AdminTitle
        eyebrow="The whole picture"
        title="Your little world, at a glance."
        actions={
          <button className="button secondary" onClick={load}>
            <RefreshCw size={15} />
            Refresh
          </button>
        }
      >
        A live view of orders, revenue and the things needing your attention.
      </AdminTitle>
      <div className="metric-grid">
        <Metric
          label="Paid revenue"
          value={money(data.revenue)}
          detail="Delivered and paid orders"
          icon={ShoppingBag}
        />
        <Metric
          label="Orders"
          value={data.orderCount}
          detail={data.pending + " awaiting confirmation"}
          icon={Package}
        />
        <Metric
          label="Customers"
          value={data.customerCount}
          detail="Registered shoppers"
          icon={Users}
        />
        <Metric
          label="Catalog"
          value={data.productCount}
          detail={data.lowStock.length + " low-stock item(s)"}
          icon={Tags}
        />
      </div>
      {data.pendingPayments > 0 && (
        <Link className="admin-alert" to="/admin/orders">
          <AlertTriangle />
          <span>
            <b>
              {data.pendingPayments} mobile payment
              {data.pendingPayments === 1 ? "" : "s"} need verification.
            </b>{" "}
            Verify them before moving an order to fulfillment.
          </span>
          <ChevronRight />
        </Link>
      )}
      <div className="admin-two-column">
        <section className="admin-card">
          <div className="card-head">
            <h2>Paid revenue · last 14 days</h2>
            <span>{money(data.days.reduce((n, d) => n + d.revenue, 0))}</span>
          </div>
          <div className="chart">
            {data.days.map((d) => (
              <div title={date(d.date) + ": " + money(d.revenue)} key={d.date}>
                <i style={{ height: ((d.revenue / max) * 100 || 2) + "%" }} />
                <small>
                  {new Date(d.date).toLocaleDateString("en", {
                    weekday: "narrow",
                  })}
                </small>
              </div>
            ))}
          </div>
        </section>
        <section className="admin-card">
          <div className="card-head">
            <h2>Low stock</h2>
            <Link to="/admin/products">Manage products</Link>
          </div>
          {data.lowStock.length ? (
            data.lowStock.slice(0, 6).map((p) => (
              <div className="admin-list-row" key={p.id}>
                <span>
                  <b>{p.name}</b>
                  <small>{p.sku}</small>
                </span>
                <i className="low-stock">
                  {p.variants.length
                    ? p.variants.reduce((n, v) => n + v.stock, 0)
                    : p.stock}{" "}
                  left
                </i>
              </div>
            ))
          ) : (
            <p className="empty-copy">Everything is stocked beautifully.</p>
          )}
        </section>
      </div>
      <section className="admin-card">
        <div className="card-head">
          <h2>Recent orders</h2>
          <Link to="/admin/orders">All orders</Link>
        </div>
        <OrderTable items={data.recentOrders} />
      </section>
    </>
  );
}
function Status({ value }) {
  return (
    <span
      className={"status " + String(value).toLowerCase().replaceAll(" ", "_")}
    >
      {String(value).replaceAll("_", " ")}
    </span>
  );
}
function OrderTable({ items, onSelect, onDelete }) {
  return (
    <div className="admin-table-wrap">
      <table className="admin-table">
        <thead>
          <tr>
            <th>Order</th>
            <th>Customer</th>
            <th>Total</th>
            <th>Payment</th>
            <th>Status</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {items.map((o) => (
            <tr key={o.id}>
              <td>
                <b>{o.reference}</b>
                <small>{date(o.createdAt)}</small>
              </td>
              <td>
                {o.customer.name}
                <small>{o.customer.phone}</small>
              </td>
              <td>{money(o.total)}</td>
              <td>
                <Status value={o.paymentStatus} />
              </td>
              <td>
                <Status value={o.status} />
              </td>
              <td>
                {onSelect && (
                  <button
                    className="icon-action"
                    onClick={() => onSelect(o)}
                    aria-label={"Open " + o.reference}
                  >
                    <Eye size={17} />
                  </button>
                )}
                {onDelete && <button className="icon-action danger" onClick={() => onDelete(o)} aria-label={'Delete '+o.reference}><Trash2 size={16} /></button>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
function ProductList() {
  const [data, setData] = useState(null),
    [error, setError] = useState(""),
    [query, setQuery] = useState(""),
    [selected, setSelected] = useState([]),
    [busy, setBusy] = useState(false);
  const nav = useNavigate();
  const load = () =>
    adminApi("/products")
      .then((r) => setData(r.items))
      .catch((e) => setError(e.message));
  useEffect(() => {
    load();
  }, []);
  const items = (data || []).filter((p) =>
    (p.name + p.sku).toLowerCase().includes(query.toLowerCase()),
  );
  async function bulk(action) {
    if (!selected.length) return;
    setBusy(true);
    try {
      await adminApi("/products/bulk", {
        method: "POST",
        body: { ids: selected, action },
      });
      notifyToast(
        action === "delete" ? "Products deleted." : "Products updated.",
      );
      setSelected([]);
      load();
    } catch (e) {
      alert(e.message);
    } finally {
      setBusy(false);
    }
  }
  function notifyToast(m) {
    const t = document.createElement("div");
    t.className = "toast show";
    t.textContent = m;
    document.body.append(t);
    setTimeout(() => t.remove(), 2500);
  }
  return (
    <>
      <AdminTitle
        title="Products"
        actions={
          <>
            <button
              className="button secondary"
              onClick={() =>
                download(
                  "beauty-baby-products.csv",
                  csv(
                    (data || []).map((p) => ({
                      name: p.name,
                      sku: p.sku,
                      price: p.price,
                      stock: p.stock,
                      active: p.active,
                      category: p.categoryId,
                    })),
                  ),
                  "text/csv",
                )
              }
            >
              <Download size={15} />
              Export
            </button>
            <Link className="button" to="/admin/products/new">
              <Plus size={16} />
              Add product
            </Link>
          </>
        }
      >
        Create, organize and keep every little favorite in stock.
      </AdminTitle>
      <ErrorBox>{error}</ErrorBox>
      <div className="admin-toolbar">
        <div className="search-field">
          <Search size={16} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by product or SKU"
          />
        </div>
        {selected.length > 0 && (
          <div className="bulk-actions">
            <b>{selected.length} selected</b>
            <button onClick={() => bulk("activate")} disabled={busy}>
              Make live
            </button>
            <button onClick={() => bulk("archive")} disabled={busy}>
              Archive
            </button>
            <button
              className="danger"
              onClick={() => {
                if (
                  confirm(
                    "Delete selected products? Products with order history cannot be deleted.",
                  )
                )
                  bulk("delete");
              }}
              disabled={busy}
            >
              Delete
            </button>
          </div>
        )}
      </div>
      {!data ? (
        <Loading />
      ) : items.length ? (
        <div className="admin-card no-pad">
          <div className="admin-table-wrap">
            <table className="admin-table products-table">
              <thead>
                <tr>
                  <th>
                    <input
                      type="checkbox"
                      checked={selected.length === items.length}
                      onChange={(e) =>
                        setSelected(
                          e.target.checked ? items.map((p) => p.id) : [],
                        )
                      }
                    />
                  </th>
                  <th>Product</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Visibility</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {items.map((p) => {
                  const stock = p.variants.length
                    ? p.variants.reduce((n, v) => n + v.stock, 0)
                    : p.stock;
                  return (
                    <tr key={p.id}>
                      <td>
                        <input
                          type="checkbox"
                          checked={selected.includes(p.id)}
                          onChange={(e) =>
                            setSelected((s) =>
                              e.target.checked
                                ? [...s, p.id]
                                : s.filter((x) => x !== p.id),
                            )
                          }
                        />
                      </td>
                      <td>
                        <div className="table-product">
                          {p.images[0] ? (
                            <img src={imageUrl(p.images[0])} alt="" />
                          ) : (
                            <span>{p.type === "toy" ? "🧸" : "🧴"}</span>
                          )}
                          <div>
                            <b>{p.name}</b>
                            <small>
                              {p.sku} · {p.tag || "Standard"}
                            </small>
                          </div>
                        </div>
                      </td>
                      <td>{money(p.price)}</td>
                      <td>
                        <span
                          className={stock <= p.lowStock ? "low-stock" : ""}
                        >
                          {stock}
                        </span>
                      </td>
                      <td>
                        <Status value={p.active ? "active" : "inactive"} />
                      </td>
                      <td>
                        <Link
                          className="icon-action"
                          to={"/admin/products/" + p.id}
                          aria-label={"Edit " + p.name}
                        >
                          <Edit3 size={16} />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <Empty title="No products match.">
          Create a product or change your search.
        </Empty>
      )}
    </>
  );
}
function Input({
  label,
  name,
  value,
  onChange,
  type = "text",
  help,
  required = false,
  disabled = false,
  options,
  rows,
  placeholder,
}) {
  return (
    <label
      className={
        "field " +
        (name === "description" ||
        name === "content" ||
        name === "address" ||
        name === "paymentInstructions"
          ? "full"
          : "")
      }
    >
      {label}
      {options ? (
        <select
          name={name}
          value={value ?? ""}
          onChange={onChange}
          disabled={disabled}
        >
          {options.map((o) => (
            <option
              key={typeof o === "string" ? o : o.value}
              value={typeof o === "string" ? o : o.value}
            >
              {typeof o === "string" ? o : o.label}
            </option>
          ))}
        </select>
      ) : rows ? (
        <textarea
          name={name}
          value={value ?? ""}
          onChange={onChange}
          rows={rows}
          required={required}
          disabled={disabled}
          placeholder={placeholder}
        />
      ) : (
        <input
          name={name}
          type={type}
          value={value ?? ""}
          onChange={onChange}
          required={required}
          disabled={disabled}
          placeholder={placeholder}
        />
      )}{" "}
      {help && <small>{help}</small>}
    </label>
  );
}
function Toggle({ label, checked, onChange, help }) {
  return (
    <label className="toggle">
      <input
        type="checkbox"
        checked={!!checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span />
      <div>
        <b>{label}</b>
        {help && <small>{help}</small>}
      </div>
    </label>
  );
}
const defaults = {
  name: "",
  slug: "",
  sku: "",
  description: "",
  ingredients: "",
  usage: "",
  price: 0,
  comparePrice: 0,
  stock: 0,
  lowStock: 5,
  categoryId: "",
  subcategoryId: "",
  brandId: "beauty-baby",
  tag: "",
  type: "bottle",
  images: [],
  active: true,
  featured: false,
  giftEligible: false,
  variants: [],
  seoTitle: "",
  seoDescription: "",
  nameBn: "",
  descriptionBn: "",
  usageBn: "",
  ageMin: 0,
  ageMax: 0,
  batteries: "",
  safety: [],
};
const safetyLabels = {
  "small-parts": "Contains small parts (not for under 3s)",
  "adult-supervision": "Play under adult supervision",
  "not-under-3": "Not suitable for children under 3",
  "not-under-36m-cord": "Long cord (not for under 3s)",
  "outdoor-only": "Outdoor use only",
  "packaging": "Keep packaging away from small children",
};
const productAgeGroups = [
  { value: "", label: "No age group", min: 0, max: 0 },
  { value: "0-12m", label: "0–12 months", min: 0, max: 11 },
  { value: "1-2y", label: "1–2 years", min: 12, max: 35 },
  { value: "3-5y", label: "3–5 years", min: 36, max: 71 },
  { value: "6-8y", label: "6–8 years", min: 72, max: 107 },
  { value: "9y+", label: "9+ years", min: 108, max: 0 },
];
function ProductEditor() {
  const { id } = useParams(),
    isNew = id === "new";
  const nav = useNavigate();
  const { store, refresh } = useStore();
  const [data, setData] = useState(isNew ? defaults : null),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [imageLink, setImageLink] = useState("");
  useEffect(() => {
    if (!isNew)
      adminApi("/products")
        .then((r) => setData(r.items.find((p) => p.id === id) || null))
        .catch((e) => setError(e.message));
  }, [id]);
  if (!data)
    return (
      <>
        <AdminTitle title={isNew ? "New product" : "Edit product"} />
        <ErrorBox>{error || "Loading product…"}</ErrorBox>
      </>
    );
  const change = (e) => {
    const { name, value } = e.target;
    setData((p) => ({
      ...p,
      [name]: ["price", "comparePrice", "stock", "lowStock", "ageMin", "ageMax"].includes(name)
        ? Number(value)
        : value,
      ...(name === "name" && isNew && !p.slug ? { slug: slug(value) } : {}),
    }));
  };
  const patch = (key, value) => setData((p) => ({ ...p, [key]: value }));
  const categories = store.categories;
  const parent = categories.filter((c) => !c.parentId);
  const subs = categories.filter((c) => c.parentId === data.categoryId);
  const ageGroup = productAgeGroups.find(({ min, max }) => min === (data.ageMin || 0) && max === (data.ageMax || 0));
  async function upload(e) {
    const file = e.target.files[0];
    if (!file) return;
    setBusy(true);
    try {
      const f = new FormData();
      f.append("file", file);
      const r = await adminApi("/upload", { method: "POST", body: f });
      patch("images", [...data.images, r.url]);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  function addImageLink() {
    const url = imageLink.trim();
    if (!/^https?:\/\//i.test(url)) { setError("Enter a valid image URL starting with http:// or https://"); return; }
    if (data.images.includes(url)) return;
    patch("images", [...data.images, url]);
    setImageLink("");
  }
  async function save(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const r = await adminApi("/products" + (isNew ? "" : "/" + id), {
        method: isNew ? "POST" : "PUT",
        body: data,
      });
      await refresh();
      nav("/admin/products/" + r.item.id, { replace: true });
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <form onSubmit={save}>
      <AdminTitle
        eyebrow="Catalog"
        title={isNew ? "Create a little favorite." : "Edit " + data.name}
        actions={
          <>
            <button
              type="button"
              className="button secondary"
              onClick={() => nav("/admin/products")}
            >
              <ArrowLeft size={15} />
              Back
            </button>
            <button className="button" disabled={busy}>
              <Save size={15} />
              {busy ? "Saving…" : "Save product"}
            </button>
          </>
        }
      />
      <ErrorBox>{error}</ErrorBox>
      <div className="editor-layout">
        <div>
          <section className="admin-card">
            <h2>Product details</h2>
            <div className="form-grid">
              <Input
                label="Product name"
                name="name"
                value={data.name}
                onChange={change}
                required
              />
              <Input
                label="URL slug"
                name="slug"
                value={data.slug}
                onChange={change}
                required
                help="Lowercase letters, numbers and hyphens only."
              />
              <Input
                label="SKU"
                name="sku"
                value={data.sku}
                onChange={change}
                required
              />
              <Input
                label="Product type"
                name="type"
                value={data.type}
                onChange={change}
                options={["bottle", "tube", "jar", "oil", "toy", "gift"]}
              />
              <Input
                label="Description"
                name="description"
                value={data.description}
                onChange={change}
                rows={5}
              />
              <Input
                label="Ingredients / materials"
                name="ingredients"
                value={data.ingredients}
                onChange={change}
                rows={4}
              />
              <Input
                label="How to use / care"
                name="usage"
                value={data.usage}
                onChange={change}
                rows={4}
              />
            </div>
          </section>
          <section className="admin-card">
            <h2>Toy details</h2>
            <div className="form-grid">
              <Input
                label="Batteries"
                name="batteries"
                value={data.batteries}
                onChange={change}
                options={[
                  { value: "", label: "Not shown" },
                  { value: "none", label: "Not needed" },
                  { value: "included", label: "Needed, included" },
                  { value: "not-included", label: "Needed, not included" },
                ]}
              />
            </div>
            <p className="muted">Safety notes shown on the product page</p>
            {Object.entries(safetyLabels).map(([key, label]) => (
              <Toggle
                key={key}
                label={label}
                checked={data.safety?.includes(key)}
                onChange={(on) =>
                  patch(
                    "safety",
                    on
                      ? [...(data.safety || []), key]
                      : (data.safety || []).filter((x) => x !== key),
                  )
                }
              />
            ))}
          </section>
          <section className="admin-card">
            <h2>Bangla (optional)</h2>
            <p className="muted">Shown when a visitor switches the shop to Bangla. Leave empty to show the English text.</p>
            <div className="form-grid">
              <Input
                label="Product name in Bangla"
                name="nameBn"
                value={data.nameBn}
                onChange={change}
              />
              <Input
                label="Description in Bangla"
                name="description"
                value={data.descriptionBn}
                onChange={(e) => patch("descriptionBn", e.target.value)}
                rows={5}
              />
              <Input
                label="How to use in Bangla"
                name="usageBn"
                value={data.usageBn}
                onChange={change}
                rows={3}
              />
            </div>
          </section>
          <section className="admin-card">
            <h2>Pricing & stock</h2>
            <div className="form-grid">
              <Input
                label="Selling price (৳)"
                name="price"
                type="number"
                value={data.price}
                onChange={change}
              />
              <Input
                label="Compare-at price (৳)"
                name="comparePrice"
                type="number"
                value={data.comparePrice}
                onChange={change}
              />
              <Input
                label="Stock on hand"
                name="stock"
                type="number"
                value={data.stock}
                onChange={change}
                disabled={data.variants.length > 0}
              />
              <Input
                label="Low-stock warning"
                name="lowStock"
                type="number"
                value={data.lowStock}
                onChange={change}
              />
            </div>
            {data.variants.length > 0 && (
              <p className="muted">
                Variant stock is used because this product has options.
              </p>
            )}
          </section>
          <Variants
            value={data.variants}
            onChange={(v) => patch("variants", v)}
          />
          <section className="admin-card">
            <h2>Search preview</h2>
            <div className="form-grid">
              <Input
                label="Search title"
                name="seoTitle"
                value={data.seoTitle}
                onChange={change}
              />
              <Input
                label="Search description"
                name="seoDescription"
                value={data.seoDescription}
                onChange={change}
                rows={3}
              />
            </div>
          </section>
        </div>
        <aside>
          <section className="admin-card">
            <h2>Organization</h2>
            <Input
              label="Collection"
              name="categoryId"
              value={data.categoryId}
              onChange={(e) => patch("categoryId", e.target.value)}
              options={[
                { value: "", label: "Choose a collection" },
                ...parent.map((c) => ({ value: c.id, label: c.name })),
              ]}
            />
            <Input
              label="Subcollection"
              name="subcategoryId"
              value={data.subcategoryId}
              onChange={change}
              options={[
                { value: "", label: "None" },
                ...subs.map((c) => ({ value: c.id, label: c.name })),
              ]}
            />
            <Input
              label="Brand"
              name="brandId"
              value={data.brandId}
              onChange={change}
              options={[
                { value: "", label: "No brand" },
                ...store.brands.map((b) => ({ value: b.id, label: b.name })),
              ]}
            />
            <Input
              label="Discovery label"
              name="tag"
              value={data.tag}
              onChange={change}
              options={[
                { value: "", label: "None" },
                "Best Seller",
                "New",
                "Sale",
              ]}
            />
            <Input
              label="Shop by Age group"
              name="ageGroup"
              value={ageGroup?.value ?? "custom"}
              onChange={(e) => {
                const group = productAgeGroups.find(({ value }) => value === e.target.value);
                if (group) setData((p) => ({ ...p, ageMin: group.min, ageMax: group.max }));
              }}
              options={ageGroup ? productAgeGroups : [...productAgeGroups, { value: "custom", label: "Custom age range" }]}
              help="Controls which Shop by Age results include this product. Use the range below if it fits more than one group."
            />
            <div className="form-grid">
              <Input label="Age from (months)" name="ageMin" type="number" value={data.ageMin ?? 0} onChange={change} />
              <Input label="Age up to (months)" name="ageMax" type="number" value={data.ageMax ?? 0} onChange={change} help="Use 0 for no upper limit." />
            </div>
            <Toggle
              label="Visible in the storefront"
              checked={data.active}
              onChange={(v) => patch("active", v)}
            />
            <Toggle
              label="Featured pick"
              checked={data.featured}
              onChange={(v) => patch("featured", v)}
            />
            <Toggle
              label="Available for gift box"
              checked={data.giftEligible}
              onChange={(v) => patch("giftEligible", v)}
            />
          </section>
          <section className="admin-card">
            <h2>Images</h2>
            <div className="product-image-link-row">
              <Input label="Image link" name="imageLink" value={imageLink} onChange={(e) => setImageLink(e.target.value)} placeholder="https://example.com/image.jpg" />
              <button type="button" className="button secondary" onClick={addImageLink}>Add image link</button>
            </div>
            <label className="upload-box">
              <Upload size={20} />
              <span>{busy ? "Uploading…" : "Upload image"}</span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                onChange={upload}
                disabled={busy}
              />
            </label>
            <div className="image-list">
              {data.images.map((src, i) => (
                <div key={src}>
                  <img src={imageUrl(src)} alt="" />
                  <button
                    type="button"
                    onClick={() =>
                      patch(
                        "images",
                        data.images.filter((_, x) => x !== i),
                      )
                    }
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          </section>
        </aside>
      </div>
    </form>
  );
}
function Variants({ value, onChange }) {
  const set = (i, key, val) =>
    onChange(
      value.map((v, n) =>
        n === i
          ? {
              ...v,
              [key]: ["price", "stock"].includes(key) ? Number(val) : val,
            }
          : v,
      ),
    );
  return (
    <section className="admin-card">
      <div className="card-head">
        <div>
          <h2>Options & variants</h2>
          <p>
            Use variants for sizes, colors or bundles. Each needs its own SKU
            and stock.
          </p>
        </div>
        <button
          type="button"
          className="button secondary small"
          onClick={() =>
            onChange([
              ...value,
              {
                id: crypto.randomUUID(),
                name: "",
                sku: "",
                price: 0,
                stock: 0,
              },
            ])
          }
        >
          <Plus size={14} />
          Add option
        </button>
      </div>
      {value.length ? (
        value.map((v, i) => (
          <div className="variant-row" key={v.id}>
            <Input
              label="Option name"
              name={"variant-name-" + i}
              value={v.name}
              onChange={(e) => set(i, "name", e.target.value)}
            />
            <Input
              label="SKU"
              name={"variant-sku-" + i}
              value={v.sku}
              onChange={(e) => set(i, "sku", e.target.value)}
            />
            <Input
              label="Price"
              name={"variant-price-" + i}
              type="number"
              value={v.price}
              onChange={(e) => set(i, "price", e.target.value)}
            />
            <Input
              label="Stock"
              name={"variant-stock-" + i}
              type="number"
              value={v.stock}
              onChange={(e) => set(i, "stock", e.target.value)}
            />
            <button
              type="button"
              className="icon-action danger"
              onClick={() => onChange(value.filter((_, x) => x !== i))}
            >
              <Trash2 size={15} />
            </button>
          </div>
        ))
      ) : (
        <p className="empty-copy">
          No options. This product uses its main price and stock.
        </p>
      )}
    </section>
  );
}
const crudDefaults = {
  categories: {
    name: "",
    slug: "",
    description: "",
    parentId: "",
    image: "",
    style: "baby",
    order: 0,
    active: true,
    nameBn: "",
    descriptionBn: "",
  },
  brands: { name: "", slug: "", description: "", image: "", active: true },
  banners: {
    title: "",
    subtitle: "",
    image: "",
    link: "/shop",
    order: 0,
    active: true,
  },
  coupons: {
    code: "",
    type: "percent",
    value: 0,
    minOrder: 0,
    maxDiscount: 0,
    usageLimit: 0,
    expiresAt: "",
    active: true,
  },
  pages: { title: "", slug: "", content: "", active: true },
  bundles: {
    name: "Gift box",
    nameBn: "গিফট বক্স",
    description: "",
    descriptionBn: "",
    pickCount: 3,
    maxItemPrice: 0,
    discountType: "none",
    discountValue: 0,
    freeGiftWrap: true,
    active: true,
  },
};
function CrudList({ kind }) {
  const { store, refresh } = useStore();
  const [data, setData] = useState(null),
    [error, setError] = useState(""),
    [edit, setEdit] = useState(null),
    [query, setQuery] = useState(""),
    [busy, setBusy] = useState(false);
  const label = labels[kind];
  const load = () =>
    adminApi("/" + kind)
      .then((r) => setData(r.items))
      .catch((e) => setError(e.message));
  useEffect(() => {
    load();
  }, [kind]);
  const items = (data || []).filter((x) =>
    (x.name || x.title || x.code || "")
      .toLowerCase()
      .includes(query.toLowerCase()),
  );
  async function save(value) {
    setBusy(true);
    try {
      await adminApi("/" + kind + (value.id ? "/" + value.id : ""), {
        method: value.id ? "PUT" : "POST",
        body: value,
      });
      setEdit(null);
      load();
      refresh();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  async function del(item) {
    if (!confirm("Delete " + (item.name || item.title || item.code) + "?"))
      return;
    try {
      await adminApi("/" + kind + "/" + item.id, { method: "DELETE" });
      load();
      refresh();
    } catch (e) {
      setError(e.message);
    }
  }
  return (
    <>
      <AdminTitle
        title={label}
        actions={
          <button
            className="button"
            onClick={() => setEdit({ ...crudDefaults[kind] })}
          >
            <Plus size={16} />
            Add {label.slice(0, -1)}
          </button>
        }
      >
        Manage the things that shape your store.
      </AdminTitle>
      <ErrorBox>{error}</ErrorBox>
      <div className="admin-toolbar">
        <div className="search-field">
          <Search size={16} />
          <input
            placeholder={"Search " + label.toLowerCase()}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>
      {!data ? (
        <Loading />
      ) : items.length ? (
        <div className="admin-card no-pad">
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>
                    {kind === "banners"
                      ? "Campaign"
                      : kind === "pages"
                        ? "Page"
                        : kind === "coupons"
                          ? "Code"
                          : "Name"}
                  </th>
                  {kind === "categories" && <th>Collection</th>}
                  {kind === "coupons" && (
                    <>
                      <th>Offer</th>
                      <th>Uses</th>
                    </>
                  )}
                  <th>Visibility</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <b>{item.title || item.name || item.code}</b>
                      <small>
                        {item.slug || item.subtitle || item.description}
                      </small>
                    </td>
                    {kind === "categories" && (
                      <td>
                        {store.categories.find((c) => c.id === item.parentId)
                          ?.name || "Top-level"}
                      </td>
                    )}
                    {kind === "coupons" && (
                      <>
                        <td>
                          {item.type === "percent"
                            ? item.value + "%"
                            : money(item.value)}
                          {item.minOrder
                            ? " · over " + money(item.minOrder)
                            : ""}
                        </td>
                        <td>
                          {item.usedCount || 0}
                          {item.usageLimit ? " / " + item.usageLimit : " / ∞"}
                        </td>
                      </>
                    )}
                    <td>
                      <Status value={item.active ? "active" : "inactive"} />
                    </td>
                    <td>
                      <button
                        className="icon-action"
                        onClick={() => setEdit(item)}
                        aria-label={
                          "Edit " + (item.name || item.title || item.code)
                        }
                      >
                        <Edit3 size={16} />
                      </button>
                      <button
                        className="icon-action danger"
                        onClick={() => del(item)}
                        aria-label={
                          "Delete " + (item.name || item.title || item.code)
                        }
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <Empty title={"No " + label.toLowerCase() + " yet."}>
          Create your first one to get started.
        </Empty>
      )}
      {edit && (
        <CrudEditor
          kind={kind}
          value={edit}
          busy={busy}
          onClose={() => setEdit(null)}
          onSave={save}
        />
      )}
    </>
  );
}
function CrudEditor({ kind, value, busy, onClose, onSave }) {
  const { store } = useStore();
  const [v, setV] = useState(value),
    [uploading, setUploading] = useState(false);
  const set = (key, value) => setV((p) => ({ ...p, [key]: value }));
  const change = (e) => {
    const { name, value } = e.target;
    set(
      name,
      ["order", "value", "minOrder", "maxDiscount", "usageLimit", "pickCount", "maxItemPrice", "discountValue"].includes(name)
        ? Number(value)
        : value,
    );
    if ((name === "name" || name === "title") && !v.slug)
      set("slug", slug(value));
    if (name === "code") set("code", value.toUpperCase());
  };
  async function upload(e) {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    try {
      const f = new FormData();
      f.append("file", file);
      if (kind === "banners") f.append("uploadType", "banner");
      set(
        "image",
        (await adminApi("/upload", { method: "POST", body: f })).url,
      );
    } catch (e) {
      alert(e.message);
    } finally {
      setUploading(false);
    }
  }
  return (
    <Modal
      title={(v.id ? "Edit " : "Add ") + (singular[kind] || labels[kind].slice(0, -1).toLowerCase())}
      onClose={onClose}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSave(v);
        }}
      >
        <div className="form-grid">
          {kind === "categories" && (
            <>
              <Input
                label="Name"
                name="name"
                value={v.name}
                onChange={change}
                required
              />
              <Input
                label="URL slug"
                name="slug"
                value={v.slug}
                onChange={change}
                required
              />
              <Input
                label="Parent collection"
                name="parentId"
                value={v.parentId}
                onChange={change}
                options={[
                  { value: "", label: "Top-level collection" },
                  ...store.categories
                    .filter((c) => !c.parentId && c.id !== v.id)
                    .map((c) => ({ value: c.id, label: c.name })),
                ]}
              />
              <Input
                label="Design color"
                name="style"
                value={v.style}
                onChange={change}
                options={["baby", "toys", "beauty", "gifts"]}
              />
              <Input
                label="Description"
                name="description"
                value={v.description}
                onChange={change}
                rows={4}
              />
              <Input
                label="Display order"
                name="order"
                type="number"
                value={v.order}
                onChange={change}
              />
              <Input
                label="Name in Bangla (optional)"
                name="nameBn"
                value={v.nameBn}
                onChange={change}
              />
              <Input
                label="Description in Bangla (optional)"
                name="descriptionBn"
                value={v.descriptionBn}
                onChange={change}
                rows={3}
              />
            </>
          )}
          {kind === "bundles" && (
            <>
              <Input label="Name" name="name" value={v.name} onChange={change} required />
              <Input label="Name in Bangla" name="nameBn" value={v.nameBn} onChange={change} />
              <Input
                label="How many toys in a box"
                name="pickCount"
                type="number"
                value={v.pickCount}
                onChange={change}
                help="The bag needs at least this many gift-box toys."
              />
              <Input
                label="Highest toy price allowed (৳)"
                name="maxItemPrice"
                type="number"
                value={v.maxItemPrice}
                onChange={change}
                help="0 = any price."
              />
              <Input
                label="Box discount"
                name="discountType"
                value={v.discountType}
                onChange={change}
                options={[
                  { value: "none", label: "No discount" },
                  { value: "percent", label: "Percent off the box" },
                  { value: "fixed", label: "Taka off the box" },
                ]}
              />
              <Input
                label="Discount value"
                name="discountValue"
                type="number"
                value={v.discountValue}
                onChange={change}
                disabled={v.discountType === "none"}
              />
              <Input label="Description" name="description" value={v.description} onChange={change} rows={3} />
              <Input label="Description in Bangla" name="descriptionBn" value={v.descriptionBn} onChange={change} rows={3} />
              <div className="full">
                <Toggle
                  label="Free gift wrap for gift boxes"
                  checked={v.freeGiftWrap}
                  onChange={(x) => set("freeGiftWrap", x)}
                />
                <p className="muted">Toys join a gift box when "Available for gift box" is ticked on the product. Only the first active gift box is used.</p>
              </div>
            </>
          )}
          {kind === "brands" && (
            <>
              <Input
                label="Name"
                name="name"
                value={v.name}
                onChange={change}
                required
              />
              <Input
                label="URL slug"
                name="slug"
                value={v.slug}
                onChange={change}
                required
              />
              <Input
                label="Description"
                name="description"
                value={v.description}
                onChange={change}
                rows={4}
              />
            </>
          )}
          {kind === "banners" && (
            <>
              <Input
                label="Campaign title"
                name="title"
                value={v.title}
                onChange={change}
                required
              />
              <Input
                label="Supporting text"
                name="subtitle"
                value={v.subtitle}
                onChange={change}
              />
              <Input
                label="Link"
                name="link"
                value={v.link}
                onChange={change}
                required
              />
              <Input
                label="Display order"
                name="order"
                type="number"
                value={v.order}
                onChange={change}
              />
            </>
          )}
          {kind === "coupons" && (
            <>
              <Input
                label="Code"
                name="code"
                value={v.code}
                onChange={change}
                required
              />
              <Input
                label="Discount kind"
                name="type"
                value={v.type}
                onChange={change}
                options={[
                  { value: "percent", label: "Percentage" },
                  { value: "fixed", label: "Fixed taka" },
                ]}
              />
              <Input
                label={v.type === "percent" ? "Percentage off" : "Taka off"}
                name="value"
                type="number"
                value={v.value}
                onChange={change}
              />
              <Input
                label="Minimum order (৳)"
                name="minOrder"
                type="number"
                value={v.minOrder}
                onChange={change}
              />
              <Input
                label="Maximum discount (৳)"
                name="maxDiscount"
                type="number"
                value={v.maxDiscount}
                onChange={change}
              />
              <Input
                label="Maximum uses (0 = unlimited)"
                name="usageLimit"
                type="number"
                value={v.usageLimit}
                onChange={change}
              />
              <Input
                label="Expiry date"
                name="expiresAt"
                type="date"
                value={v.expiresAt?.slice(0, 10)}
                onChange={change}
              />
            </>
          )}
          {kind === "pages" && (
            <>
              <Input
                label="Page title"
                name="title"
                value={v.title}
                onChange={change}
                required
              />
              <Input
                label="URL slug"
                name="slug"
                value={v.slug}
                onChange={change}
                required
              />
              <Input
                label="Content"
                name="content"
                value={v.content}
                onChange={change}
                rows={12}
                required
                help="Use plain text. Paragraph breaks are preserved on the storefront."
              />
            </>
          )}
          {["categories", "brands", "banners"].includes(kind) && (
            <div className="full">
              <Input label="Image link" name="image" value={v.image || ""} onChange={change} placeholder="https://example.com/image.jpg" />
              <label className="upload-box compact">
                <Upload size={18} />
                <span>{uploading ? "Uploading…" : "Upload image"}</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  onChange={upload}
                  disabled={uploading}
                />
              </label>
              {v.image && (
                <img className="form-image" src={imageUrl(v.image)} alt="Preview" />
              )}
            </div>
          )}
        </div>
        <Toggle
          label="Visible on the storefront"
          checked={v.active}
          onChange={(x) => set("active", x)}
        />
        <div className="modal-actions">
          <button type="button" className="button secondary" onClick={onClose}>
            Cancel
          </button>
          <button className="button" disabled={busy || uploading}>
            {busy ? "Saving…" : "Save changes"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
function Orders() {
  const [data, setData] = useState(null),
    [selected, setSelected] = useState(null),
    [error, setError] = useState(""),
    [filter, setFilter] = useState("");
  const load = () =>
    adminApi("/orders")
      .then((r) => setData(r.items))
      .catch((e) => setError(e.message));
  useEffect(() => {
    load();
  }, []);
  const items = (data || []).filter(
    (o) => !filter || o.status === filter || o.paymentStatus === filter,
  );
  return (
    <>
      <AdminTitle
        title="Orders"
        actions={
          <button
            className="button secondary"
            onClick={() =>
              download(
                "beauty-baby-orders.csv",
                csv(
                  (data || []).map((o) => ({
                    reference: o.reference,
                    date: o.createdAt,
                    customer: o.customer.name,
                    phone: o.customer.phone,
                    total: o.total,
                    payment: o.paymentMethod,
                    paymentStatus: o.paymentStatus,
                    status: o.status,
                  })),
                ),
                "text/csv",
              )
            }
          >
            <Download size={15} />
            Export
          </button>
        }
      >
        Confirm, fulfill and follow every little joy from checkout to delivery.
      </AdminTitle>
      <ErrorBox>{error}</ErrorBox>
      <div className="admin-toolbar">
        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="">All orders</option>
          {[
            "pending",
            "confirmed",
            "processing",
            "shipped",
            "delivered",
            "cancelled",
            "returned",
            "pending_verification",
            "paid",
          ].map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
      </div>
      {!data ? (
        <Loading />
      ) : items.length ? (
        <div className="admin-card no-pad">
          <OrderTable items={items} onSelect={setSelected} onDelete={async (order) => {if(!window.confirm('Delete '+order.reference+' permanently? Reserved stock will be returned.'))return;try{await adminApi('/orders/'+order.id,{method:'DELETE'});load();}catch(e){setError(e.message);}}} />
        </div>
      ) : (
        <Empty title="No matching orders." />
      )}
      {selected && (
        <OrderEditor
          order={selected}
          onClose={() => setSelected(null)}
          onSave={() => {
            setSelected(null);
            load();
          }}
        />
      )}
    </>
  );
}
function OrderEditor({ order, onClose, onSave }) {
  const [v, setV] = useState({
      status: order.status,
      paymentStatus: order.paymentStatus,
      courier: order.courier || "",
      trackingNumber: order.trackingNumber || "",
      adminNotes: order.adminNotes || "",
    }),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState(null);
  const set = (key, value) => setV((x) => ({ ...x, [key]: value }));
  async function save(e) {
    e.preventDefault();
    setBusy(true);
    try {
      await adminApi("/orders/" + order.id, { method: "PUT", body: v });
      onSave();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <Modal title={order.reference} onClose={onClose} wide>
      <form onSubmit={save}>
        <div className="order-editor">
          <div>
            <h3>Customer & delivery</h3>
            <p>
              <b>{order.customer.name}</b>
              <br />
              {order.customer.phone}
              <br />
              {order.customer.email}
            </p>
            <p>
              {order.customer.address}
              <br />
              {order.customer.city}
            </p>
            {order.giftWrap && (
              <p style={{ background: "#fff0b8", borderRadius: 12, padding: "10px 12px" }}>
                <b>🎁 {order.giftBox ? "Gift box: wrap the toys together" : "Gift wrap this order"}</b>
                {order.giftNote && (
                  <>
                    <br />
                    Card message: “{order.giftNote}”
                  </>
                )}
              </p>
            )}
            {order.customer.notes && (
              <p>
                <b>Customer note</b>
                <br />
                {order.customer.notes}
              </p>
            )}
            <h3>Items</h3>
            {order.items.map((i, n) => (
              <div className="summary-item" key={n}>
                {i.image && <button type="button" onClick={() => setPreview({src:i.image,name:i.name})} aria-label={'Open large image of '+i.name} style={{width:58,height:58,padding:2,flex:'0 0 58px',border:'1px solid #e5dce9',borderRadius:10,background:'#fbf8fd',cursor:'zoom-in'}}><img src={imageUrl(i.image)} alt="" style={{width:'100%',height:'100%',objectFit:'contain',display:'block'}} /></button>}
                <span>
                  {i.name}
                  {i.variantName && " · " + i.variantName}
                  <small>
                    {i.sku} · quantity {i.quantity}
                  </small>
                </span>
                <b>{money(i.price * i.quantity)}</b>
              </div>
            ))}
            <div className="summary-line">
              <span>Subtotal</span>
              <b>{money(order.subtotal)}</b>
            </div>
            <div className="summary-line">
              <span>Delivery</span>
              <b>{money(order.shipping)}</b>
            </div>
            {order.discount > 0 && (
              <div className="summary-line">
                <span>Discount</span>
                <b>−{money(order.discount)}</b>
              </div>
            )}
            {order.bundleDiscount > 0 && (
              <div className="summary-line">
                <span>Gift box saving</span>
                <b>−{money(order.bundleDiscount)}</b>
              </div>
            )}
            {order.giftWrap && (
              <div className="summary-line">
                <span>Gift wrap</span>
                <b>{order.giftWrapFee ? money(order.giftWrapFee) : "Free"}</b>
              </div>
            )}
            <div className="summary-line total">
              <span>Total</span>
              <b>{money(order.total)}</b>
            </div>
          </div>
          <div>
            <h3>Fulfillment</h3>
            <Input
              label="Order status"
              name="status"
              value={v.status}
              onChange={(e) => set("status", e.target.value)}
              options={[v.status, ...(order.allowedTransitions || [])].filter(
                (x, i, a) => a.indexOf(x) === i,
              )}
            />
            <Input
              label="Payment status"
              name="paymentStatus"
              value={v.paymentStatus}
              onChange={(e) => set("paymentStatus", e.target.value)}
              options={[
                "unpaid",
                "pending_verification",
                "paid",
                "failed",
                "refunded",
              ]}
            />
            {order.paymentMethod !== "cod" && (
              <section className="payment-check">
                <h4>Manual {order.paymentMethod} payment</h4>
                <p>
                  Transaction ID: <b>{order.transactionId}</b>
                  <br />
                  Sender number: <b>{order.senderPhone}</b>
                </p>
                <p>
                  Verify this payment in your merchant wallet before changing it
                  to paid.
                </p>
              </section>
            )}
            <Input
              label="Courier"
              name="courier"
              value={v.courier}
              onChange={(e) => set("courier", e.target.value)}
              placeholder="e.g. Pathao, RedX"
            />
            <Input
              label="Tracking number"
              name="trackingNumber"
              value={v.trackingNumber}
              onChange={(e) => set("trackingNumber", e.target.value)}
            />
            <Input
              label="Internal notes"
              name="adminNotes"
              value={v.adminNotes}
              onChange={(e) => set("adminNotes", e.target.value)}
              rows={5}
            />
            <ErrorBox>{error}</ErrorBox>
            <button className="button full-width" disabled={busy}>
              {busy ? "Saving…" : "Save fulfillment update"}
            </button>
            <details>
              <summary>Order history</summary>
              {order.history.map((h, i) => (
                <p key={i}>
                  <small>{new Date(h.at).toLocaleString()}</small>
                  <br />
                  {h.note}
                </p>
              ))}
            </details>
          </div>
        </div>
      </form>
      {preview && <Modal title={preview.name} onClose={() => setPreview(null)} wide><img src={imageUrl(preview.src)} alt={preview.name} style={{display:'block',width:'100%',maxHeight:'75vh',objectFit:'contain',background:'#fbf8fd',borderRadius:14}} /></Modal>}
    </Modal>
  );
}
function Customers() {
  const [data, setData] = useState(null),
    [error, setError] = useState("");
  const load = () =>
    adminApi("/customers")
      .then(setData)
      .catch((e) => setError(e.message));
  useEffect(() => {
    load();
  }, []);
  return (
    <>
      <AdminTitle
        title="Customers"
        actions={
          <button
            className="button secondary"
            onClick={() =>
              download(
                "beauty-baby-customers.csv",
                csv(
                  (data?.items || []).map((x) => ({
                    name: x.name,
                    email: x.email,
                    phone: x.phone,
                    orders: x.orders,
                    spent: x.spent,
                    active: x.active,
                    joined: x.createdAt,
                  })),
                ),
                "text/csv",
              )
            }
          >
            <Download size={15} />
            Export
          </button>
        }
      >
        A clear view of registered shoppers and their order history.
      </AdminTitle>
      <ErrorBox>{error}</ErrorBox>
      {!data ? (
        <Loading />
      ) : (
        <>
          <div className="metric-grid mini">
            <Metric
              label="Registered customers"
              value={data.items.length}
              detail="Accounts created"
              icon={Users}
            />
            <Metric
              label="Guest orders"
              value={data.guests.length}
              detail="No account required"
              icon={ShoppingBag}
            />
          </div>
          <section className="admin-card no-pad">
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Customer</th>
                    <th>Orders</th>
                    <th>Paid spend</th>
                    <th>Account</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {data.items.map((c) => (
                    <tr key={c.id}>
                      <td>
                        <b>{c.name}</b>
                        <small>
                          {c.email}
                          <br />
                          {c.phone}
                        </small>
                      </td>
                      <td>{c.orders}</td>
                      <td>{money(c.spent)}</td>
                      <td>
                        <Status value={c.active ? "active" : "inactive"} />
                      </td>
                      <td>
                        <button
                          className="button secondary small"
                          onClick={async () => {
                            try {
                              await adminApi("/customers/" + c.id, {
                                method: "PATCH",
                                body: { active: !c.active },
                              });
                              load();
                            } catch (e) {
                              setError(e.message);
                            }
                          }}
                        >
                          {c.active ? "Disable" : "Enable"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
          {data.guests.length > 0 && (
            <section className="admin-card">
              <h2>Guest checkout contacts</h2>
              {data.guests.map((x) => (
                <div className="admin-list-row" key={x.reference}>
                  <span>
                    <b>{x.name}</b>
                    <small>
                      {x.email || x.phone} · {x.reference}
                    </small>
                  </span>
                  <b>{money(x.total)}</b>
                </div>
              ))}
            </section>
          )}
        </>
      )}
    </>
  );
}
function Reviews() {
  const [data, setData] = useState(null),
    [error, setError] = useState("");
  const load = () =>
    adminApi("/reviews")
      .then((r) => setData(r.items))
      .catch((e) => setError(e.message));
  useEffect(() => {
    load();
  }, []);
  async function edit(id, options) {
    try {
      await adminApi("/reviews/" + id, {
        method: options.delete ? "DELETE" : "PATCH",
        body: options.delete ? undefined : { approved: options.approved },
      });
      load();
    } catch (e) {
      setError(e.message);
    }
  }
  return (
    <>
      <AdminTitle title="Reviews">
        Approve customer and guest reviews before they appear in your storefront.
      </AdminTitle>
      <ErrorBox>{error}</ErrorBox>
      {!data ? (
        <Loading />
      ) : data.length ? (
        <div className="review-grid">
          {data.map((r) => (
            <article className="admin-card" key={r.id}>
              <div className="row-between">
                <b>{r.name || "Anonymous"}</b>
                <Status value={r.approved ? "approved" : "pending"} />
              </div>
              <small>
                {r.productName} · {"★".repeat(r.rating)} · {date(r.createdAt)}
              </small>
              <p>{r.comment}</p>
              <div className="row">
                <button
                  className="button secondary small"
                  onClick={() => edit(r.id, { approved: !r.approved })}
                >
                  {r.approved ? "Hide" : "Approve"}
                </button>
                <button
                  className="button danger small"
                  onClick={() => {
                    if (confirm("Delete this review?"))
                      edit(r.id, { delete: true });
                  }}
                >
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <Empty title="No reviews to moderate." />
      )}
    </>
  );
}
function Newsletter() {
  const [data, setData] = useState(null),
    [error, setError] = useState("");
  const load = () =>
    adminApi("/newsletter")
      .then((r) => setData(r.items))
      .catch((e) => setError(e.message));
  useEffect(() => {
    load();
  }, []);
  return (
    <>
      <AdminTitle
        title="Newsletter"
        actions={
          <button
            className="button secondary"
            onClick={() =>
              download(
                "beauty-baby-subscribers.csv",
                csv(
                  (data || []).map((x) => ({
                    email: x.email,
                    subscribed: x.createdAt,
                    active: x.active,
                  })),
                ),
                "text/csv",
              )
            }
          >
            <Download size={15} />
            Export list
          </button>
        }
      >
        People who asked to hear about your next little delight.
      </AdminTitle>
      <ErrorBox>{error}</ErrorBox>
      {!data ? (
        <Loading />
      ) : data.length ? (
        <section className="admin-card no-pad">
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Email</th>
                  <th>Subscribed</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {data.map((x) => (
                  <tr key={x.id}>
                    <td>{x.email}</td>
                    <td>{date(x.createdAt)}</td>
                    <td>
                      <button
                        className="icon-action danger"
                        onClick={async () => {
                          if (confirm("Remove this subscriber?"))
                            try {
                              await adminApi("/newsletter/" + x.id, {
                                method: "DELETE",
                              });
                              load();
                            } catch (e) {
                              setError(e.message);
                            }
                        }}
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : (
        <Empty title="No newsletter subscribers yet." />
      )}
    </>
  );
}
function StoreSettings() {
  const { store, refresh, user } = useStore();
  const [v, setV] = useState(store.settings),
    [tab, setTab] = useState(user?.role === 'ad_manager' ? "integrations" : "brand"),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  const set = (k, x) => setV((p) => ({ ...p, [k]: x }));
  const change = (e) => {
    const { name, value } = e.target;
    set(
      name,
      ["insideDhaka", "outsideDhaka", "freeShippingMin", "giftWrapFee"].includes(name)
        ? Number(value)
        : value,
    );
  };
  async function save(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const result = await adminApi("/settings", { method: "PUT", body: v });
      setV(result.settings);
      await refresh();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  async function upload(e, field = "logo") {
    const file = e.target.files[0];
    if (!file) return;
    setBusy(true);
    try {
      const f = new FormData();
      f.append("file", file);
      f.append("uploadType", field);
      set(field, (await adminApi("/upload", { method: "POST", body: f })).url);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => {
    let active = true;
    adminApi("/settings")
      .then(({ settings }) => {
        if (active) setV(settings);
      })
      .catch((e) => {
        if (active) setError(e.message);
      });
    return () => {
      active = false;
    };
  }, []);
  const tabs = user?.role === 'ad_manager' ? [["integrations", "Marketing & integrations"]] : [
    ["brand", "Brand & contact"],
    ["home", "Home content"],
    ["delivery", "Delivery & payment"],
    ["integrations", "Marketing & integrations"],
    ["email", "Order email"],
    ["navigation", "Navigation & community"],
  ];
  return (
    <form onSubmit={save}>
      <AdminTitle
        title={user?.role === 'ad_manager' ? "Marketing settings" : "Store design"}
        actions={
          <button className="button" disabled={busy}>
            <Save size={15} />
            {busy ? "Saving…" : "Save changes"}
          </button>
        }
      >
        {user?.role === 'ad_manager' ? 'Control Google Analytics and Facebook Pixel for your storefront.' : 'Control the words, images, delivery and payment choices that appear in your storefront.'}
      </AdminTitle>
      <ErrorBox>{error}</ErrorBox>
      <div className="setting-tabs">
        {tabs.map(([id, label]) => (
          <button
            type="button"
            className={tab === id ? "active" : ""}
            key={id}
            onClick={() => setTab(id)}
          >
            {label}
          </button>
        ))}
      </div>
      <section className="admin-card settings-card">
        {tab === "brand" && (
          <>
            <h2>Brand & contact</h2>
            <div className="form-grid">
              <Input
                label="Store name"
                name="brandName"
                value={v.brandName}
                onChange={change}
                required
              />
              <Input
                label="Primary color"
                name="primaryColor"
                value={v.primaryColor}
                onChange={change}
                required
              />
              <Input
                label="Announcement bar"
                name="announcement"
                value={v.announcement}
                onChange={change}
              />
              <Input
                label="Announcement bar in Bangla (optional)"
                name="announcementBn"
                value={v.announcementBn}
                onChange={change}
              />
              <Input
                label="Support email"
                name="email"
                type="email"
                value={v.email}
                onChange={change}
              />
              <Input
                label="Support mobile"
                name="phone"
                value={v.phone}
                onChange={change}
              />
              <Input
                label="Address"
                name="address"
                value={v.address}
                onChange={change}
                rows={3}
              />
            </div>
            <label className="upload-box compact">
              <Upload size={18} />
              <span>{busy ? "Uploading…" : "Upload brand logo"}</span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                onChange={upload}
                disabled={busy}
              />
            </label>
            <Input label="Logo image link" name="logo" value={v.logo || ""} onChange={change} placeholder="https://example.com/logo.png" />
            {v.logo && (
              <img className="brand-preview" src={imageUrl(v.logo)} alt="Store logo" />
            )}
            <label className="upload-box compact">
              <Upload size={18} />
              <span>Upload favicon</span>
              <input type="file" accept="image/png,image/jpeg,image/webp,image/gif,.ico"
                onChange={e => upload(e, "favicon")} disabled={busy} />
            </label>
            <Input label="Favicon image link" name="favicon" value={v.favicon || ""} onChange={change} placeholder="https://example.com/favicon.png" />
            {v.favicon && <img width="40" height="40" src={imageUrl(v.favicon)} alt="Favicon" />}
          </>
        )}
        {tab === "home" && (
          <>
            <h2>Home page copy</h2>
            <div className="form-grid">
              <Input
                label="Hero eyebrow"
                name="heroEyebrow"
                value={v.heroEyebrow}
                onChange={change}
              />
              <Input
                label="Hero title"
                name="heroTitle"
                value={v.heroTitle}
                onChange={change}
              />
              <Input
                label="Hero accent"
                name="heroAccent"
                value={v.heroAccent}
                onChange={change}
              />
              <Input
                label="Hero description"
                name="heroDescription"
                value={v.heroDescription}
                onChange={change}
                rows={3}
              />
              <Input
                label="Hero title in Bangla (optional)"
                name="heroTitleBn"
                value={v.heroTitleBn}
                onChange={change}
              />
              <Input
                label="Hero accent in Bangla (optional)"
                name="heroAccentBn"
                value={v.heroAccentBn}
                onChange={change}
              />
              <Input
                label="Hero description in Bangla (optional)"
                name="heroDescriptionBn"
                value={v.heroDescriptionBn}
                onChange={change}
                rows={3}
              />
              <Input
                label="Category section description"
                name="categoryDescription"
                value={v.categoryDescription}
                onChange={change}
                rows={3}
              />
              <Input
                label="Product section description"
                name="productDescription"
                value={v.productDescription}
                onChange={change}
                rows={3}
              />
              <Input
                label="Story title"
                name="storyTitle"
                value={v.storyTitle}
                onChange={change}
                rows={3}
              />
              <Input
                label="Story description"
                name="storyDescription"
                value={v.storyDescription}
                onChange={change}
                rows={4}
              />
              <Input
                label="Community description"
                name="communityDescription"
                value={v.communityDescription}
                onChange={change}
                rows={3}
              />
              <Input
                label="Footer description"
                name="footerDescription"
                value={v.footerDescription}
                onChange={change}
                rows={3}
              />
            </div>
            <Toggle
              label="Show build-a-box gifting"
              checked={v.showBundles}
              onChange={(x) => set("showBundles", x)}
            />
            <Toggle
              label="Show community area"
              checked={v.showCommunity}
              onChange={(x) => set("showCommunity", x)}
            />
          </>
        )}
        {tab === "delivery" && (
          <>
            <h2>Delivery & payment</h2>
            <div className="form-grid">
              <Input
                label="Inside Dhaka delivery (৳)"
                name="insideDhaka"
                type="number"
                value={v.insideDhaka}
                onChange={change}
              />
              <Input
                label="Outside Dhaka delivery (৳)"
                name="outsideDhaka"
                type="number"
                value={v.outsideDhaka}
                onChange={change}
              />
              <Input
                label="Free shipping from (৳)"
                name="freeShippingMin"
                type="number"
                value={v.freeShippingMin}
                onChange={change}
              />
              <Input
                label="Gift wrap fee (৳)"
                name="giftWrapFee"
                type="number"
                value={v.giftWrapFee ?? 50}
                onChange={change}
                help="Charged when a shopper ticks gift wrap at checkout. Gift boxes can wrap for free."
              />
              <Input
                label="Payment instructions"
                name="paymentInstructions"
                value={v.paymentInstructions}
                onChange={change}
                rows={4}
              />
            </div>
            <Toggle
              label="Cash on delivery"
              checked={v.codEnabled}
              onChange={(x) => set("codEnabled", x)}
              help="Customers pay when their delivery arrives."
            />
            <Toggle
              label="Accept manual bKash payments"
              checked={v.bkashEnabled}
              onChange={(x) => set("bkashEnabled", x)}
              help="You must verify each transaction before fulfillment."
            />
            {v.bkashEnabled && (
              <Input
                label="bKash receiving number"
                name="bkashNumber"
                value={v.bkashNumber}
                onChange={change}
              />
            )}
            <Toggle
              label="Accept manual Nagad payments"
              checked={v.nagadEnabled}
              onChange={(x) => set("nagadEnabled", x)}
              help="You must verify each transaction before fulfillment."
            />
            {v.nagadEnabled && (
              <Input
                label="Nagad receiving number"
                name="nagadNumber"
                value={v.nagadNumber}
                onChange={change}
              />
            )}
          </>
        )}
        {tab === "integrations" && (
          <>
            <h2>Marketing & integrations</h2>
            <p className="muted">
              Connect analytics, Meta Pixel and Cloudinary from this panel. API
              secrets stay on the server.
            </p>
            <Toggle
              label="Google Analytics"
              checked={v.integrations?.googleAnalytics?.enabled}
              onChange={(x) =>
                setV((p) => ({
                  ...p,
                  integrations: {
                    ...p.integrations,
                    googleAnalytics: {
                      ...p.integrations?.googleAnalytics,
                      enabled: x,
                    },
                  },
                }))
              }
            />
            <Input
              label="Measurement ID"
              name="ga-id"
              value={v.integrations?.googleAnalytics?.measurementId || ""}
              onChange={(e) =>
                setV((p) => ({
                  ...p,
                  integrations: {
                    ...p.integrations,
                    googleAnalytics: {
                      ...p.integrations?.googleAnalytics,
                      measurementId: e.target.value,
                    },
                  },
                }))
              }
              placeholder="G-XXXXXXXXXX"
            />
            <Toggle
              label="Facebook Pixel"
              checked={v.integrations?.facebookPixel?.enabled}
              onChange={(x) =>
                setV((p) => ({
                  ...p,
                  integrations: {
                    ...p.integrations,
                    facebookPixel: {
                      ...p.integrations?.facebookPixel,
                      enabled: x,
                    },
                  },
                }))
              }
            />
            <Input
              label="Pixel ID"
              name="pixel-id"
              value={v.integrations?.facebookPixel?.pixelId || ""}
              onChange={(e) =>
                setV((p) => ({
                  ...p,
                  integrations: {
                    ...p.integrations,
                    facebookPixel: {
                      ...p.integrations?.facebookPixel,
                      pixelId: e.target.value,
                    },
                  },
                }))
              }
              placeholder="123456789012345"
            />
            <Toggle
              label="Cloudinary uploads"
              checked={v.integrations?.cloudinary?.enabled}
              onChange={(x) =>
                setV((p) => ({
                  ...p,
                  integrations: {
                    ...p.integrations,
                    cloudinary: { ...p.integrations?.cloudinary, enabled: x },
                  },
                }))
              }
            />
            <div className="form-grid">
              <Input
                label="Cloud name"
                name="cloud-name"
                value={v.integrations?.cloudinary?.cloudName || ""}
                onChange={(e) =>
                  setV((p) => ({
                    ...p,
                    integrations: {
                      ...p.integrations,
                      cloudinary: {
                        ...p.integrations?.cloudinary,
                        cloudName: e.target.value,
                      },
                    },
                  }))
                }
              />
              <Input
                label="Upload preset"
                name="upload-preset"
                value={v.integrations?.cloudinary?.uploadPreset || ""}
                onChange={(e) =>
                  setV((p) => ({
                    ...p,
                    integrations: {
                      ...p.integrations,
                      cloudinary: {
                        ...p.integrations?.cloudinary,
                        uploadPreset: e.target.value,
                      },
                    },
                  }))
                }
              />
              <Input
                label="Folder"
                name="cloudinary-folder"
                value={v.integrations?.cloudinary?.folder || ""}
                onChange={(e) =>
                  setV((p) => ({
                    ...p,
                    integrations: {
                      ...p.integrations,
                      cloudinary: {
                        ...p.integrations?.cloudinary,
                        folder: e.target.value,
                      },
                    },
                  }))
                }
              />
              <Input
                label="API key"
                name="cloudinary-api-key"
                value={v.integrations?.cloudinary?.apiKey || ""}
                placeholder={v.integrations?.cloudinary?.credentialsConfigured ? "Saved securely - leave blank to keep" : "Cloudinary API key"}
                onChange={(e) =>
                  setV((p) => ({
                    ...p,
                    integrations: {
                      ...p.integrations,
                      cloudinary: {
                        ...p.integrations?.cloudinary,
                        apiKey: e.target.value,
                      },
                    },
                  }))
                }
              />
              <Input
                label="API secret"
                name="cloudinary-api-secret"
                type="password"
                value={v.integrations?.cloudinary?.apiSecret || ""}
                placeholder={v.integrations?.cloudinary?.credentialsConfigured ? "Saved securely - leave blank to keep" : "Cloudinary API secret"}
                onChange={(e) =>
                  setV((p) => ({
                    ...p,
                    integrations: {
                      ...p.integrations,
                      cloudinary: {
                        ...p.integrations?.cloudinary,
                        apiSecret: e.target.value,
                      },
                    },
                  }))
                }
              />
            </div>
            <p className="muted">Cloudinary credentials are encrypted before storage and never returned to the browser.</p>
          </>
        )}
        {tab === "email" && (
          <>
            <h2>Order confirmation email</h2>
            <p className="muted">
              Control customer confirmations and optional internal forwarding.
              Gmail/SMTP credentials stay on the server.
            </p>
            <Toggle
              label="Send order confirmation emails"
              checked={v.emailSettings?.enabled}
              onChange={(x) =>
                setV((p) => ({
                  ...p,
                  emailSettings: { ...p.emailSettings, enabled: x },
                }))
              }
            />
            <Toggle
              label="Forward a copy to the store"
              checked={v.emailSettings?.forwardingEnabled}
              onChange={(x) =>
                setV((p) => ({
                  ...p,
                  emailSettings: { ...p.emailSettings, forwardingEnabled: x },
                }))
              }
            />
            <Input
              label="Forwarding email"
              name="forwarding-email"
              type="email"
              value={v.emailSettings?.forwardingEmail || ""}
              onChange={(e) =>
                setV((p) => ({
                  ...p,
                  emailSettings: {
                    ...p.emailSettings,
                    forwardingEmail: e.target.value,
                  },
                }))
              }
              placeholder="orders@yourstore.com"
            />
            <div className="form-grid">
              <Input
                label="Sender name"
                name="sender-name"
                value={v.emailSettings?.senderName || ""}
                onChange={(e) =>
                  setV((p) => ({
                    ...p,
                    emailSettings: {
                      ...p.emailSettings,
                      senderName: e.target.value,
                    },
                  }))
                }
              />
              <Input
                label="Reply-to email"
                name="reply-to"
                type="email"
                value={v.emailSettings?.replyTo || ""}
                onChange={(e) =>
                  setV((p) => ({
                    ...p,
                    emailSettings: {
                      ...p.emailSettings,
                      replyTo: e.target.value,
                    },
                  }))
                }
              />
            </div>
            <div className="form-grid">
              <Input
                label="Sender Gmail / SMTP username"
                name="smtp-user"
                type="email"
                value={v.emailSettings?.smtpUser || ""}
                onChange={(e) =>
                  setV((p) => ({
                    ...p,
                    emailSettings: {
                      ...p.emailSettings,
                      smtpUser: e.target.value,
                    },
                  }))
                }
                placeholder="your-store@gmail.com"
              />
              <Input
                label="Sender Gmail app password"
                name="smtp-password"
                type="text"
                value={v.emailSettings?.smtpPassword || ""}
                onChange={(e) =>
                  setV((p) => ({
                    ...p,
                    emailSettings: {
                      ...p.emailSettings,
                      smtpPassword: e.target.value,
                    },
                  }))
                }
                placeholder="16-character app password"
              />
            </div>
          </>
        )}
        {tab === "navigation" && (
          <>
            <h2>Navigation & social links</h2>
            <div className="nav-editor">
              {v.navLinks.map((link, i) => (
                <div key={i}>
                  <Input
                    label="Label"
                    name={"label-" + i}
                    value={link.label}
                    onChange={(e) =>
                      set(
                        "navLinks",
                        v.navLinks.map((x, n) =>
                          n === i ? { ...x, label: e.target.value } : x,
                        ),
                      )
                    }
                  />
                  <Input
                    label="Link"
                    name={"url-" + i}
                    value={link.url}
                    onChange={(e) =>
                      set(
                        "navLinks",
                        v.navLinks.map((x, n) =>
                          n === i ? { ...x, url: e.target.value } : x,
                        ),
                      )
                    }
                  />
                  <button
                    type="button"
                    className="icon-action danger"
                    onClick={() =>
                      set(
                        "navLinks",
                        v.navLinks.filter((_, n) => n !== i),
                      )
                    }
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
              <button
                type="button"
                className="button secondary small"
                onClick={() =>
                  set("navLinks", [...v.navLinks, { label: "", url: "/shop" }])
                }
              >
                <Plus size={14} />
                Add navigation link
              </button>
            </div>
            <div className="form-grid">
              <Input
                label="Instagram URL"
                name="instagram"
                value={v.instagram}
                onChange={change}
              />
              <Input
                label="Facebook URL"
                name="facebook"
                value={v.facebook}
                onChange={change}
              />
              <Input
                label="TikTok URL"
                name="tiktok"
                value={v.tiktok}
                onChange={change}
              />
              <Input
                label="Pinterest URL"
                name="pinterest"
                value={v.pinterest}
                onChange={change}
              />
            </div>
          </>
        )}
      </section>
    </form>
  );
}
function Team() {
  const { user } = useStore();
  const [data, setData] = useState(null),
    [audit, setAudit] = useState(null),
    [error, setError] = useState(""),
    [add, setAdd] = useState(false);
  const load = () => {
    adminApi("/staff")
      .then((r) => setData(r.items))
      .catch((e) => setError(e.message));
    adminApi("/audit")
      .then((r) => setAudit(r.items))
      .catch(() => setAudit([]));
  };
  useEffect(() => {
    if (user.role === "admin") load();
  }, []);
  if (user.role !== "admin")
    return (
      <div>
        <AdminTitle title="Team & activity" />
        <Empty title="Admin access required.">
          Only an admin can manage staff and view store activity.
        </Empty>
      </div>
    );
  return (
    <>
      <AdminTitle
        title="Team & activity"
        actions={
          <button className="button" onClick={() => setAdd(true)}>
            <Plus size={16} />
            Add staff member
          </button>
        }
      >
        Give your team the access they need, then keep a clear record of
        important store changes.
      </AdminTitle>
      <ErrorBox>{error}</ErrorBox>
      {!data ? (
        <Loading />
      ) : (
        <section className="admin-card no-pad">
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Role</th>
                  <th>Access</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {data.map((x) => (
                  <tr key={x.id}>
                    <td>
                      <b>{x.name}</b>
                      <small>{x.email}</small>
                    </td>
                    <td>
                      <Status value={x.role} />
                    </td>
                    <td>
                      <Status value={x.active ? "active" : "inactive"} />
                    </td>
                    <td>
                      {x.id !== user.id && (
                        <div className="row"><select value={x.role} onChange={async (e) => { try { await adminApi("/staff/" + x.id, { method: "PATCH", body: { active: x.active, role: e.target.value } }); load(); } catch (error) { setError(error.message); } }}><option value="admin">Admin</option><option value="store_manager">Store Manager</option><option value="ad_manager">Ad Manager</option></select><button className="button secondary small" onClick={async () => { try { await adminApi("/staff/" + x.id, { method: "PATCH", body: { active: !x.active, role: x.role } }); load(); } catch (e) { setError(e.message); } }}>{x.active ? "Disable" : "Enable"}</button></div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
      <section className="admin-card">
        <h2>Recent store activity</h2>
        {audit?.length ? (
          audit.slice(0, 30).map((a) => (
            <div className="admin-list-row" key={a.id}>
              <span>
                <b>{a.action.replaceAll(".", " ")}</b>
                <small>
                  {a.actor} · {a.detail}
                </small>
              </span>
              <small>{new Date(a.createdAt).toLocaleString()}</small>
            </div>
          ))
        ) : (
          <p className="empty-copy">No activity to show yet.</p>
        )}
      </section>
      {add && (
        <StaffEditor
          onClose={() => setAdd(false)}
          onSave={() => {
            setAdd(false);
            load();
          }}
        />
      )}
    </>
  );
}
function StaffEditor({ onClose, onSave }) {
  const [v, setV] = useState({
      name: "",
      email: "",
      password: "",
      role: "store_manager",
    }),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  const change = (e) =>
    setV((x) => ({ ...x, [e.target.name]: e.target.value }));
  return (
    <Modal title="Add staff member" onClose={onClose}>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          try {
            await adminApi("/staff", { method: "POST", body: v });
            onSave();
          } catch (e) {
            setError(e.message);
          } finally {
            setBusy(false);
          }
        }}
      >
        <Input
          label="Name"
          name="name"
          value={v.name}
          onChange={change}
          required
        />
        <Input
          label="Email"
          name="email"
          type="email"
          value={v.email}
          onChange={change}
          required
        />
        <Input
          label="Temporary password"
          name="password"
          type="password"
          value={v.password}
          onChange={change}
          required
          help="At least 10 characters. Ask them to change it after sign-in."
        />
        <Input
          label="Role"
          name="role"
          value={v.role}
          onChange={change}
          options={[
            {
              value: "admin",
              label: "Admin — full access",
            },
            { value: "store_manager", label: "Store Manager — products, categories, brands and orders" },
            { value: "ad_manager", label: "Ad Manager — Google Analytics and Facebook Pixel" },
          ]}
        />
        <ErrorBox>{error}</ErrorBox>
        <div className="modal-actions">
          <button type="button" className="button secondary" onClick={onClose}>
            Cancel
          </button>
          <button className="button" disabled={busy}>
            {busy ? "Creating…" : "Create account"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
