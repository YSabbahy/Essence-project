import { useEffect, useState } from "react";
import type { Product } from "../api";
import { detailsOf, money, onSale, soldOut } from "../catalog";
import { isIllustration, srcSet } from "../images";
import { ProductCard, type Lists } from "../components/ProductCard";

interface Props { product: Product; products: Product[]; lists: Lists; onBuy: (p: Product, quantity?: number) => void }

export default function ProductPage({ product: p, products, lists, onBuy }: Props) {
  const d = detailsOf(p);
  const [quantity, setQuantity] = useState(1);
  const limit = Math.min(20, p.stock ?? 20);
  const fav = lists.favorites.includes(p.name), signed = lists.signature.includes(p.name);

  useEffect(() => {
    document.title = `${p.name} | Essence`;
    return () => { document.title = "Essence - Luxury Perfumes"; };
  }, [p.name]);

  // Closest first: same family, then same category, then nearest price.
  const score = (x: Product) => (d?.family && detailsOf(x)?.family === d.family ? 2 : 0) + (x.category === p.category ? 4 : 0);
  const related = products.filter((x) => x.id !== p.id)
    .sort((a, b) => score(b) - score(a) || Math.abs(a.price - p.price) - Math.abs(b.price - p.price))
    .slice(0, 4);

  const notes = d ? ([["Top notes", d.top], ["Heart notes", d.heart], ["Base notes", d.base]] as const).filter(([, list]) => list.length) : [];

  return (
    <main className="container">
      <nav className="crumbs" aria-label="Breadcrumb">
        <a href="#/">Home</a><i className="fas fa-chevron-right" />
        <a href={`#/?category=${p.category}`}>{p.category === "Men" ? "For Him" : "For Her"}</a><i className="fas fa-chevron-right" />
        <span aria-current="page">{p.name}</span>
      </nav>

      <div className="pdp">
        <figure className="pdp-media">
          <img src={p.imageUrl} srcSet={srcSet(p.imageUrl)} sizes="(max-width: 900px) 100vw, 560px" alt={p.name} width={640} height={800} />
          {isIllustration(p.imageUrl) && <figcaption>Illustration only. It does not show the actual bottle.</figcaption>}
        </figure>

        <div className="pdp-info">
          {d?.brand && <p className="eyebrow">{d.brand}</p>}
          <h1>{p.name}</h1>
          {d?.concentration && <p className="card-meta">{d.concentration}</p>}
          <p className="price-row price-large">
            <span className="price-current">{money(p.price)}</span>
            {onSale(p) && <s className="price-old">{money(p.oldPrice)}</s>}
          </p>
          {d && <p className="pdp-description">{d.description}</p>}

          {p.stock !== undefined && (
            <p className={`stock ${p.stock === 0 ? "out" : p.stock <= 3 ? "low" : ""}`}>
              {p.stock === 0 ? "Sold out" : p.stock <= 3 ? `Only ${p.stock} left` : "In stock"}
            </p>
          )}

          <div className="pdp-buy">
            <div className="stepper" role="group" aria-label="Quantity">
              <button type="button" aria-label="Decrease quantity" disabled={quantity <= 1} onClick={() => setQuantity(quantity - 1)}>−</button>
              <output aria-live="polite">{quantity}</output>
              <button type="button" aria-label="Increase quantity" disabled={quantity >= limit} onClick={() => setQuantity(quantity + 1)}>+</button>
            </div>
            <button type="button" className="btn btn-solid" disabled={soldOut(p)} onClick={() => onBuy(p, quantity)}>
              {soldOut(p) ? "Sold out" : `Buy now · ${money(p.price * quantity)}`}
            </button>
          </div>
          <div className="pdp-save">
            <button type="button" className="text-btn" aria-pressed={fav} onClick={() => lists.toggleFavorite(p.name)}><i className={`${fav ? "fas" : "far"} fa-heart`} /> {fav ? "In your wishlist" : "Add to wishlist"}</button>
            <button type="button" className="text-btn" aria-pressed={signed} onClick={() => lists.toggleSignature(p.name)}><i className="fas fa-star" /> {signed ? "In My Signature" : "Add to My Signature"}</button>
          </div>

          {notes.length > 0 && (
            <section className="notes" aria-label="Scent notes">
              <h2>Scent profile{d.family && <span>{d.family}</span>}</h2>
              <dl>
                {notes.map(([label, list]) => <div key={label}><dt>{label}</dt><dd>{list.join(", ")}</dd></div>)}
              </dl>
            </section>
          )}

          <details className="accordion">
            <summary>Shipping and returns<i className="fas fa-plus" /></summary>
            <p>Standard delivery 5–7 business days, free over $150. Unopened bottles can be returned within 30 days. <a href="#/shipping-returns">Read the full policy</a>.</p>
          </details>
          <details className="accordion">
            <summary>About this store<i className="fas fa-plus" /></summary>
            <p>Essence is a demo project. No payment is taken and no real order is shipped.</p>
          </details>
        </div>
      </div>

      <section className="related">
        <h2 className="section-title">You may also like</h2>
        <div className="product-grid">{related.map((x) => <ProductCard key={x.id} product={x} lists={lists} onBuy={onBuy} />)}</div>
      </section>
    </main>
  );
}
