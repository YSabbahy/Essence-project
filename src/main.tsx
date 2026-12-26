import { StrictMode, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { getProducts, type Product } from "./api";
import { fallbackProducts } from "./products";
import { useStored } from "./useStored";
import { OrderModal } from "./OrderModal";
import { Footer } from "./Footer";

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
  const [user, setUser] = useState(() => { try { return localStorage.getItem("username"); } catch { return null; } });
  const light = theme === "light";

  useEffect(() => { getProducts().then(setProducts).catch(() => { /* keep the built-in list */ }); }, []);
  useEffect(() => { document.body.classList.toggle("light-mode", light); try { localStorage.setItem("essence-theme", light ? "light" : "dark"); } catch { /* ignore */ } }, [light]);
  useEffect(() => {
    const section = new URLSearchParams(location.search).get("section");
    if (section === "discounts-section") setView("discounts");
    else if (section === "selection" || section === "signature") setView(section);
    else if (section) scrollTo(section);
  }, []);

  const show = (next: View, target: string) => { setView(next); setMenu(false); scrollTo(target); };
  const logout = () => { try { localStorage.removeItem("username"); } catch { /* ignore */ } setUser(null); };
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

  const section = (id: string, title: string, list: Product[]) => (
    <section className="products-section" id={id}>
      <h2 className="section-title">{title}</h2>
      {list.length === 0 && <p style={{ textAlign: "center" }}>Nothing here yet.</p>}
      <div className="product-grid">
        {list.map((p) => {
          const fav = favorites.includes(p.name), bag = signature.includes(p.name);
          return (
            <div className="product-card" key={p.id}>
              <div className="image-wrapper">
                {p.oldPrice > p.price && <span className="discount-badge">-{Math.round((1 - p.price / p.oldPrice) * 100)}%</span>}
                <img src={p.imageUrl} alt={p.name} loading="lazy" />
                <div className="card-actions">
                  <button className={`icon-btn heart-btn ${fav ? "active" : ""}`} aria-label="Wishlist" aria-pressed={fav} onClick={() => setFavorites(toggle(favorites, p.name))}><i className={`${fav ? "fas" : "far"} fa-heart`} /></button>
                  <button className={`icon-btn bag-btn ${bag ? "active" : ""}`} aria-label="Signature" aria-pressed={bag} onClick={() => setSignature(toggle(signature, p.name))}><i className={`fas ${bag ? "fa-check" : "fa-shopping-bag"}`} /></button>
                </div>
              </div>
              <h3>{p.name}</h3>
              <div className="price-row">
                {p.oldPrice > p.price && <span className="price-old">${p.oldPrice.toFixed(2)}</span>}
                <span className="price-current">${p.price.toFixed(2)}</span>
              </div>
              <button className="shop-btn" onClick={() => setOrder(p)}><i className="fas fa-bag-shopping" /> Shop Now</button>
            </div>
          );
        })}
      </div>
    </section>
  );

  return (
    <>
      <div className="mobile-topbar">
        <button className="mobile-menu-btn" aria-label="Open menu" onClick={() => setMenu(true)}><i className="fas fa-bars" /></button>
        <span className="mobile-topbar-logo">Essence</span>
        {themeButton("theme-toggle-mobile")}
      </div>
      <div id="nav-overlay" className={menu ? "open" : ""} onClick={() => setMenu(false)} />
      <div id="navbar" className={menu ? "open" : ""}>
        <button className="nav-close-btn" aria-label="Close menu" onClick={() => setMenu(false)}><i className="fas fa-times" /></button>
        <div id="heading">
          <a href="./"><h2>Essence</h2></a>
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
                  <a href="login.html" className="nav-link-btn side-nav-item"><i className="fas fa-right-to-bracket" /> <span>Sign In</span></a>
                  <a href="register.html" className="nav-link-btn side-nav-item accent"><i className="fas fa-user-plus" /> <span>Sign Up</span></a>
                </>
              )}
            </div>
          </nav>
        </div>
      </div>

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
        {view === "all" && <>{section("men-section", "For Him", products.filter((p) => p.category === "Men"))}{section("women-section", "For Her", products.filter((p) => p.category === "Women"))}</>}
        {view === "discounts" && section("discounts", "Discounts", products.filter((p) => p.oldPrice > p.price))}
        {view === "signature" && section("signature", "My Signature", products.filter((p) => signature.includes(p.name)))}
        {view === "selection" && section("selection", "Your Selection", products.filter((p) => favorites.includes(p.name)))}
        <Footer />
      </div>
      {order && <OrderModal product={order} onClose={() => setOrder(null)} />}
    </>
  );
}

createRoot(document.getElementById("root")!).render(<StrictMode><App /></StrictMode>);
