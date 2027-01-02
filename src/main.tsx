import { StrictMode, useCallback, useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/inter/wght.css";
import "@fontsource/cormorant-garamond/500.css";
import "@fontsource/cormorant-garamond/600.css";
import "@fontsource/cormorant-garamond/500-italic.css";
import { API, getProducts, type Product } from "./api";
import { applyFilters, noFilters, onSale, slug, type Category, type Filters } from "./catalog";
import { fallbackProducts } from "./products";
import { useStored } from "./useStored";
import { usePageEffects } from "./usePageEffects";
import { OrderModal } from "./OrderModal";
import { Footer } from "./Footer";
import { Header } from "./components/Header";
import { Toolbar } from "./components/Toolbar";
import { ProductCard, type Lists } from "./components/ProductCard";
import ProductPage from "./pages/Product";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Faq from "./pages/Faq";
import Shipping from "./pages/Shipping";
import Login from "./pages/Login";
import Register from "./pages/Register";
import NotFound from "./pages/NotFound";

const pages: Record<string, () => JSX.Element> = { about: About, contact: Contact, faq: Faq, "shipping-returns": Shipping, login: Login, register: Register };
const readRoute = () => location.hash.replace(/^#\/?/, "").split("?")[0];
const isNames = (v: unknown): v is string[] => Array.isArray(v) && v.every((x) => typeof x === "string");
const scrollToCatalog = () => requestAnimationFrame(() => document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth" }));

function App() {
  const [products, setProducts] = useState(fallbackProducts);
  const [loaded, setLoaded] = useState(false);
  const [route, setRoute] = useState(readRoute);
  const [filters, setFilters] = useState<Filters>(noFilters);
  const [order, setOrder] = useState<{ product: Product; quantity: number } | null>(null);
  const [favorites, setFavorites] = useStored("essence-favorites", [], isNames);
  const [signature, setSignature] = useStored("essence-signature", [], isNames);
  // The inline script in index.html has already applied the saved theme.
  const [theme, setTheme] = useState(() => (document.body.classList.contains("light-mode") ? "light" : "dark"));
  const [user, setUser] = useState<string | null>(null);
  const [toast, setToast] = useState("");
  const shopScroll = useRef(0);
  const light = theme === "light";
  usePageEffects(route);

  const refresh = useCallback(() => {
    getProducts().then(setProducts).catch(() => { /* keep the built-in list */ }).finally(() => setLoaded(true));
  }, []);
  useEffect(refresh, [refresh]);

  useEffect(() => {
    document.body.classList.toggle("light-mode", light);
    try { localStorage.setItem("essence-theme", theme); } catch { /* storage unavailable */ }
  }, [light, theme]);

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

  useEffect(() => {
    let previous = readRoute();
    const sync = () => {
      const next = readRoute();
      const params = new URLSearchParams(location.hash.split("?")[1]);
      // "section" links come from the older pages and bookmarks.
      const section = params.get("section");
      const category = params.get("category") ?? (section === "men-section" ? "Men" : section === "women-section" ? "Women" : null);
      if (previous === "") shopScroll.current = window.scrollY;
      const back = next === "" && previous.startsWith("product/");
      previous = next;
      setRoute(next);
      setOrder(null);
      if (category === "Men" || category === "Women") {
        setFilters({ ...noFilters, category });
        setTimeout(scrollToCatalog, 50);
      } else {
        setTimeout(() => window.scrollTo({ top: back ? shopScroll.current : 0, behavior: "instant" }), 0);
      }
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  const goShop = (category: Category) => {
    setFilters({ ...noFilters, category });
    if (route) location.hash = "/";
    setTimeout(category === "all" && !route ? () => window.scrollTo({ top: 0, behavior: "smooth" }) : scrollToCatalog, 60);
  };
  const search = () => {
    if (route) location.hash = "/";
    setTimeout(() => { document.getElementById("catalog-search")?.focus({ preventScroll: true }); scrollToCatalog(); }, 60);
  };
  const logout = async () => {
    try {
      const res = await fetch(`${API}/auth/logout`, { method: "POST", credentials: "include" });
      if (res.ok) setUser(null);
    } catch { /* server unreachable: stay signed in */ }
  };

  const toggle = (list: string[], set: (v: string[]) => void, name: string, label: string) => {
    const has = list.includes(name);
    set(has ? list.filter((n) => n !== name) : [...list, name]);
    setToast(`${name} ${has ? "removed from" : "added to"} ${label}`);
  };
  const lists: Lists = {
    favorites, signature,
    toggleFavorite: (name) => toggle(favorites, setFavorites, name, "your wishlist"),
    toggleSignature: (name) => toggle(signature, setSignature, name, "My Signature"),
  };
  const buy = (product: Product, quantity = 1) => setOrder({ product, quantity });
  const closeOrder = useCallback(() => setOrder(null), []);

  const grid = (list: Product[]) => <div className="product-grid">{list.map((p) => <ProductCard key={p.id} product={p} lists={lists} onBuy={buy} />)}</div>;

  const collection = (title: string, list: Product[], empty: string) => (
    <main className="container collection">
      <h1 className="section-title">{title}</h1>
      {list.length ? grid(list) : (
        <div className="empty"><p>{empty}</p><button type="button" className="btn btn-outline" onClick={() => goShop("all")}>Browse all fragrances</button></div>
      )}
    </main>
  );

  const content = () => {
    if (route === "") {
      const list = applyFilters(products, filters);
      return (
        <>
          <section className="hero">
            <div className="hero-content">
              <p className="eyebrow">Haute parfumerie</p>
              <h1>Elevate your <em>presence</em></h1>
              <p>From dark leather to delicate florals, find the scent that is unmistakably yours.</p>
              <button type="button" className="btn btn-solid" onClick={scrollToCatalog}>Explore the collection <i className="fas fa-arrow-right" /></button>
            </div>
            <div className="hero-visual">
              <img src={`images/hero-bottle-${light ? "light" : "dark"}.webp`} alt="" />
            </div>
          </section>
          <main className="container" id="catalog">
            <h2 className="section-title">The collection</h2>
            <Toolbar products={products} filters={filters} count={list.length} onChange={setFilters} />
            {list.length ? grid(list) : (
              <div className="empty"><p>No fragrances match these filters.</p><button type="button" className="btn btn-outline" onClick={() => setFilters(noFilters)}>Reset filters</button></div>
            )}
          </main>
        </>
      );
    }
    if (route === "offers") return collection("Offers", products.filter(onSale), "There are no offers right now.");
    if (route === "wishlist") return collection("Wishlist", products.filter((p) => favorites.includes(p.name)), "Tap the heart on a fragrance to save it here.");
    if (route === "signature") return collection("My Signature", products.filter((p) => signature.includes(p.name)), "Tap the star on the scents you wear.");
    if (route.startsWith("product/")) {
      const product = products.find((p) => slug(p.name) === route.slice("product/".length));
      if (product) return <ProductPage key={product.id} product={product} products={products} lists={lists} onBuy={buy} />;
      return loaded ? <NotFound /> : <main className="container empty" aria-busy="true"><p>Loading…</p></main>;
    }
    const Page = pages[route] ?? NotFound;
    return <Page />;
  };

  const auth = route === "login" || route === "register";

  return (
    <>
      <Header route={route} category={filters.category} light={light} user={user} favorites={favorites.length} signature={signature.length}
        onShop={goShop} onSearch={search} onTheme={() => setTheme(light ? "dark" : "light")} onLogout={logout} />
      {content()}
      {!auth && <Footer />}
      <div className={`toast ${toast ? "show" : ""}`} role="status">{toast}</div>
      {order && <OrderModal key={order.product.id} product={order.product} quantity={order.quantity} onClose={closeOrder} onOrdered={refresh} />}
    </>
  );
}

createRoot(document.getElementById("root")!).render(<StrictMode><App /></StrictMode>);
