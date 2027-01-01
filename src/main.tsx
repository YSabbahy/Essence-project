import { StrictMode, useCallback, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { API, getProducts, type Product } from "./api";
import { fallbackProducts } from "./products";
import { useStored } from "./useStored";
import { OrderModal } from "./OrderModal";
import { QuickView, arrange, type Sort } from "./extras";
import { Footer } from "./Footer";
import { usePageEffects } from "./usePageEffects";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Faq from "./pages/Faq";
import Shipping from "./pages/Shipping";
import Login from "./pages/Login";
import Register from "./pages/Register";
import NotFound from "./pages/NotFound";

const pages: Record<string, () => JSX.Element> = { about: About, contact: Contact, faq: Faq, "shipping-returns": Shipping, login: Login, register: Register };
const readRoute = () => location.hash.replace(/^#\/?/, "").split("?")[0];

type View = "all" | "discounts" | "signature" | "selection";
const isNames = (v: unknown): v is string[] => Array.isArray(v) && v.every((x) => typeof x === "string");

const toggle = (list: string[], name: string) => (list.includes(name) ? list.filter((n) => n !== name) : [...list, name]);
const scrollTo = (id: string) => requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }));

function App() {
  const [products, setProducts] = useState(fallbackProducts);
  const [view, setView] = useState<View>("all");
  const [menu, setMenu] = useState(false);
  const [order, setOrder] = useState<Product | null>(null);
  const [favorites, setFavorites] = useStored("essence-favorites", [], isNames);
  const [signature, setSignature] = useStored("essence-signature", [], isNames);
  const [theme, setTheme] = useState(() => { try { return localStorage.getItem("essence-theme") ?? "dark"; } catch { return "dark"; } });
  const [user, setUser] = useState<string | null>(null);
  const light = theme === "light";
  const [route, setRoute] = useState(readRoute);
  const Page = route ? (pages[route] ?? NotFound) : null;
  usePageEffects(route);
  const [quick, setQuick] = useState<Product | null>(null);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<Sort>("default");
  const [toast, setToast] = useState("");
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 2200);
    return () => clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    fetch(`${API}/auth/me`, { credentials: "include" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setUser(d?.username ?? null))
      .catch(() => setUser(null));
  }, [route]);
  const closeOrder = useCallback(() => setOrder(null), []);

  useEffect(() => { getProducts().then(setProducts).catch(() => { /* keep the built-in list */ }); }, []);
  useEffect(() => { document.body.classList.toggle("light-mode", light); try { localStorage.setItem("essence-theme", light ? "light" : "dark"); } catch { /* ignore */ } }, [light]);
  useEffect(() => {
    const sync = () => {
      setRoute(readRoute());
      setMenu(false);
      const section = new URLSearchParams(location.hash.split("?")[1]).get("section");
      if (section === "discounts-section") setView("discounts");
      else if (section === "selection" || section === "signature") setView(section);
      else if (section) setView("all");
      if (section) setTimeout(() => scrollTo(section), 50);
      else window.scrollTo(0, 0);
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  // A link to the page you're already on doesn't change the hash, so scroll up here.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const href = (e.target as Element).closest("a")?.getAttribute("href");
      if (!href?.startsWith("#/")) return;
      if (href === "#/") setView("all");
      if (href === (location.hash || "#/")) window.scrollTo({ top: 0, behavior: "smooth" });
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  const show = (next: View, target: string) => { if (route) location.hash = "/"; setView(next); setMenu(false); setTimeout(() => scrollTo(target), 50); };
  const logout = async () => {
    try {
      const res = await fetch(`${API}/auth/logout`, { method: "POST", credentials: "include" });
      if (res.ok) setUser(null);
    } catch { /* server unreachable: stay signed in */ }
  };
  const themeButton = (extra: string) => (
    <button className={`theme-toggle-btn ${extra}`} aria-label="Toggle light mode" onClick={() => setTheme(light ? "dark" : "light")}>
      <i className={`fas ${light ? "fa-sun" : "fa-moon"}`} />
    </button>
  );
  const navButton = (id: View, icon: string, label: string, count?: number) => (
    <button className={`nav-main-btn side-nav-item ${view === id ? "active" : ""}`} onClick={() => show(view === id ? "all" : id, id)}>
      <i className={`fas ${icon}`} /> <span>{label}</span>
      {count !== undefined && <span className="count-badge">{count}</span>}
    </button>
  );

  const section = (id: string, title: string, all: Product[], list = arrange(all, query, sort)) => (
    <section className="products-section" id={id}>
      <h2 className="section-title">{title}</h2>
      {list.length === 0 && <p style={{ textAlign: "center" }}>{all.length ? "No perfumes match your search." : "Nothing here yet."}</p>}
      <div className="product-grid">
        {list.map((p) => {
          const fav = favorites.includes(p.name), bag = signature.includes(p.name);
          return (
            <div className="product-card" key={p.id}>
              <div className="image-wrapper">
                {p.oldPrice != null && p.oldPrice > p.price && <span className="discount-badge">-{Math.round((1 - p.price / p.oldPrice) * 100)}%</span>}
                <button className="quick-btn" aria-label={`Quick view: ${p.name}`} onClick={() => setQuick(p)}><img src={p.imageUrl} srcSet={`${p.imageUrl.replace(".webp", "-400.webp")} 400w, ${p.imageUrl} 640w`} sizes="(max-width: 768px) 45vw, 300px" alt={p.name} width={640} height={800} loading="lazy" decoding="async" /></button>
                <div className="card-actions">
                  <button className={`icon-btn heart-btn ${fav ? "active" : ""}`} aria-label="Wishlist" aria-pressed={fav} onClick={() => { setFavorites(toggle(favorites, p.name)); setToast(`${p.name} ${fav ? "removed from" : "added to"} Your Selection`); }}><i className={`${fav ? "fas" : "far"} fa-heart`} /></button>
                  <button className={`icon-btn bag-btn ${bag ? "active" : ""}`} aria-label="Signature" aria-pressed={bag} onClick={() => { setSignature(toggle(signature, p.name)); setToast(`${p.name} ${bag ? "removed from" : "added to"} My Signature`); }}><i className={`fas ${bag ? "fa-check" : "fa-shopping-bag"}`} /></button>
                </div>
              </div>
              <h3>{p.name}</h3>
              <div className="price-row">
                {p.oldPrice != null && p.oldPrice > p.price && <span className="price-old">${p.oldPrice.toFixed(2)}</span>}
                <span className="price-current">${p.price.toFixed(2)}</span>
              </div>
              <button className="shop-btn" onClick={() => setOrder(p)}><i className="fas fa-bag-shopping" /> Shop Now</button>
            </div>
          );
        })}
      </div>
    </section>
  );

  if (Page && (route === "login" || route === "register")) return <div onClick={(e) => { if ((e.target as Element).closest(".theme-toggle-btn")) setTheme(light ? "dark" : "light"); }}><Page /></div>;

  return (
    <>
      <div className="mobile-topbar">
        <button className="mobile-menu-btn" aria-label="Open menu" onClick={() => setMenu(true)}><i className="fas fa-bars" /></button>
        <a href="#/" className="mobile-topbar-logo">Essence</a>
        {themeButton("theme-toggle-mobile")}
      </div>
      <div id="nav-overlay" className={menu ? "open" : ""} onClick={() => setMenu(false)} />
      <div id="navbar" className={menu ? "open" : ""}>
        <button className="nav-close-btn" aria-label="Close menu" onClick={() => setMenu(false)}><i className="fas fa-times" /></button>
        <div id="heading">
          <a href="#/"><h2>Essence</h2></a>
          <div className="theme-toggle-wrap">{themeButton("")}<span className="theme-label">{light ? "Light" : "Dark"} Mode</span></div>
        </div>
        <div id="navbar-buttons">
          <nav className="nav-group gender-toggle" aria-label="Shop by">
            <button className="btn-gender" onClick={() => show("all", "men-section")}>For Him</button>
            <button className="btn-gender" onClick={() => show("all", "women-section")}>For Her</button>
          </nav>
          <nav className="nav-group nav-main-group" aria-label="Collections">
            <span className="nav-group-label">Collections</span>
            {navButton("discounts", "fa-tags", "Discounts")}
            {navButton("signature", "fa-star", "My Signature", signature.length)}
            {navButton("selection", "fa-heart", "Your Selection", favorites.length)}
          </nav>
          <div className="navbar-spacer" />
          <nav className="nav-group account-group" aria-label="Account">
            <div className="account-box">
              {user ? (
                <>
                  <div className="user-chip"><i className="fas fa-circle-user" /> <span>{user}</span></div>
                  <button className="nav-link-btn side-nav-item" onClick={logout}><i className="fas fa-right-from-bracket" /> <span>Logout</span></button>
                </>
              ) : (
                <>
                  <a href="#/login" className="nav-link-btn side-nav-item"><i className="fas fa-right-to-bracket" /> <span>Sign In</span></a>
                  <a href="#/register" className="nav-link-btn side-nav-item accent"><i className="fas fa-user-plus" /> <span>Sign Up</span></a>
                </>
              )}
            </div>
          </nav>
        </div>
      </div>

      {Page ? <><Page /><Footer /></> : <>
      <section className="hero-section" id="hero">
        <div className="hero-container">
          <div className="hero-content">
            <span className="hero-subtitle">HAUTE PARFUMERIE</span>
            <h1 className="hero-title">ELEVATE YOUR <br /><span className="highlight">PRESENCE</span></h1>
            <p className="hero-description">Discover an exclusive world of luxury fragrances. From bold, dark leather notes to delicate floral accents—find your unforgettable signature scent.</p>
            <div className="hero-actions">
              <button className="hero-buy-btn btn-gender" onClick={() => show("all", "men-section")}><span>EXPLORE COLLECTION</span> <i className="fas fa-arrow-right" /></button>
            </div>
            <div className="brand-categories">
              <button className="category-link btn-gender" onClick={() => show("all", "men-section")}>MEN's</button>
              <span className="cat-dot">•</span>
              <button className="category-link btn-gender" onClick={() => show("all", "women-section")}>WOMEN's</button>
              <span className="cat-dot">•</span>
              <button className="category-link" onClick={() => show("discounts", "discounts")}>DISCOUNTS</button>
            </div>
          </div>
          <div className="hero-visual">
            <div className="bottle-card">
              <img src={`images/hero-bottle-${light ? "light" : "dark"}.webp`} alt="Signature Perfume Collection" className={`hero-bottle-img theme-img-${light ? "light" : "dark"}`} />
            </div>
          </div>
        </div>
      </section>

      <div id="main-content">
        <div className="shop-tools">
          <input type="search" aria-label="Search perfumes" placeholder="Search perfumes" value={query} onChange={(e) => setQuery(e.target.value)} />
          <select aria-label="Sort by price" value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
            <option value="default">Featured</option>
            <option value="low">Price: low to high</option>
            <option value="high">Price: high to low</option>
          </select>
        </div>
        {view === "all" && <>{section("men-section", "For Him", products.filter((p) => p.category === "Men"))}{section("women-section", "For Her", products.filter((p) => p.category === "Women"))}</>}
        {view === "discounts" && section("discounts", "Discounts", products.filter((p) => (p.oldPrice ?? 0) > p.price))}
        {view === "signature" && section("signature", "My Signature", products.filter((p) => signature.includes(p.name)))}
        {view === "selection" && section("selection", "Your Selection", products.filter((p) => favorites.includes(p.name)))}
        <Footer />
      </div>
      </>}
      {quick && <QuickView product={quick} onClose={() => setQuick(null)} onBuy={() => { setOrder(quick); setQuick(null); }} />}
      <div className={`toast ${toast ? "show" : ""}`} role="status">{toast}</div>
      {order && <OrderModal product={order} onClose={closeOrder} />}
    </>
  );
}

createRoot(document.getElementById("root")!).render(<StrictMode><App /></StrictMode>);
