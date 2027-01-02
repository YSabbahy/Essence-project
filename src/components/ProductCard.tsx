import type { Product } from "../api";
import { detailsOf, money, onSale, productUrl, soldOut } from "../catalog";
import { isIllustration, srcSet } from "../images";

export interface Lists {
  favorites: string[];
  signature: string[];
  toggleFavorite: (name: string) => void;
  toggleSignature: (name: string) => void;
}

export function ProductCard({ product: p, lists, onBuy }: { product: Product; lists: Lists; onBuy: (p: Product) => void }) {
  const d = detailsOf(p);
  const fav = lists.favorites.includes(p.name), signed = lists.signature.includes(p.name);
  return (
    <article className="product-card">
      <div className="card-media">
        <a href={productUrl(p)} tabIndex={-1} aria-hidden="true">
          <img src={p.imageUrl} srcSet={srcSet(p.imageUrl)} sizes="(max-width: 700px) 50vw, 300px" alt="" width={640} height={800} loading="lazy" decoding="async" />
        </a>
        {onSale(p) && <span className="badge badge-sale">-{Math.round((1 - p.price / p.oldPrice) * 100)}%</span>}
        {soldOut(p) && <span className="badge badge-out">Sold out</span>}
        {isIllustration(p.imageUrl) && <span className="illustration-tag">Illustration</span>}
        <div className="card-actions">
          <button className={`round-btn ${fav ? "active" : ""}`} aria-label={`Wishlist: ${p.name}`} title="Wishlist" aria-pressed={fav} onClick={() => lists.toggleFavorite(p.name)}><i className={`${fav ? "fas" : "far"} fa-heart`} /></button>
          <button className={`round-btn ${signed ? "active" : ""}`} aria-label={`My Signature: ${p.name}`} title="My Signature" aria-pressed={signed} onClick={() => lists.toggleSignature(p.name)}><i className="fas fa-star" /></button>
        </div>
      </div>
      <div className="card-body">
        <p className="card-brand">{d?.brand || p.category}</p>
        <h3><a href={productUrl(p)}>{p.name}</a></h3>
        <p className="card-meta">{[d?.concentration, d?.family].filter(Boolean).join(" · ")}</p>
        <p className="price-row">
          <span className="price-current">{money(p.price)}</span>
          {onSale(p) && <s className="price-old">{money(p.oldPrice)}</s>}
        </p>
        <button className="btn btn-outline" disabled={soldOut(p)} onClick={() => onBuy(p)}>{soldOut(p) ? "Sold out" : "Buy now"}</button>
      </div>
    </article>
  );
}
