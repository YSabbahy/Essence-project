import { useEffect, useState } from "react";
import type { Category } from "../catalog";

interface Props {
  route: string; category: Category; light: boolean; user: string | null; favorites: number; signature: number;
  onShop: (category: Category) => void; onSearch: () => void; onTheme: () => void; onLogout: () => void;
}

export function Header({ route, category, light, user, favorites, signature, onShop, onSearch, onTheme, onLogout }: Props) {
  const [menu, setMenu] = useState(false);
  useEffect(() => setMenu(false), [route]);
  useEffect(() => {
    document.body.classList.toggle("nav-locked", menu);
    const escape = (e: KeyboardEvent) => e.key === "Escape" && setMenu(false);
    window.addEventListener("keydown", escape);
    return () => { window.removeEventListener("keydown", escape); document.body.classList.remove("nav-locked"); };
  }, [menu]);

  const shopLink = (id: Category, label: string) => (
    <button type="button" className="nav-link" aria-current={route === "" && category === id ? "page" : undefined} onClick={() => { setMenu(false); onShop(id); }}>{label}</button>
  );
  const pageLink = (to: string, label: string) => (
    <a className="nav-link" href={`#/${to}`} aria-current={route === to ? "page" : undefined}>{label}</a>
  );

  return (
    <header className="site-header">
      <button type="button" className="icon-link menu-btn" aria-label="Open menu" aria-expanded={menu} onClick={() => setMenu(true)}><i className="fas fa-bars" /></button>
      <a href="#/" className="logo" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>Essence</a>
      {menu && <div className="nav-overlay" onClick={() => setMenu(false)} />}
      <nav className={`main-nav ${menu ? "open" : ""}`} aria-label="Main">
        <button type="button" className="icon-link menu-close" aria-label="Close menu" onClick={() => setMenu(false)}><i className="fas fa-times" /></button>
        {shopLink("all", "Shop all")}
        {shopLink("Men", "For Him")}
        {shopLink("Women", "For Her")}
        {pageLink("offers", "Offers")}
        {pageLink("about", "About")}
        {pageLink("signature", "My Signature")}
        <div className="drawer-account">
          {user ? <button type="button" className="nav-link" onClick={onLogout}>Sign out ({user})</button> : <>{pageLink("login", "Sign in")}{pageLink("register", "Create account")}</>}
        </div>
      </nav>
      <div className="header-actions">
        <button type="button" className="icon-link" aria-label="Search" title="Search" onClick={onSearch}><i className="fas fa-magnifying-glass" /></button>
        <a className="icon-link" href="#/wishlist" aria-label={`Wishlist, ${favorites} items`} title="Wishlist"><i className="far fa-heart" />{favorites > 0 && <b>{favorites}</b>}</a>
        <a className="icon-link signature-link" href="#/signature" aria-label={`My Signature, ${signature} items`} title="My Signature"><i className="fas fa-star" />{signature > 0 && <b>{signature}</b>}</a>
        {user
          ? <button type="button" className="icon-link account-link" aria-label={`Sign out ${user}`} title={`Sign out (${user})`} onClick={onLogout}><i className="fas fa-right-from-bracket" /></button>
          : <a className="icon-link account-link" href="#/login" aria-label="Sign in" title="Sign in"><i className="fas fa-circle-user" /></a>}
        <button type="button" className="icon-link" aria-label={light ? "Switch to dark mode" : "Switch to light mode"} title="Theme" onClick={onTheme}><i className={`fas ${light ? "fa-sun" : "fa-moon"}`} /></button>
      </div>
    </header>
  );
}
