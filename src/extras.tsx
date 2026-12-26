import { useEffect, useRef } from "react";
import type { Product } from "./api";

// Demo descriptions, written for this practice project.
const notes: Record<string, string> = {
  "Midnight Oud": "Oud, black pepper, leather", "Golden Amber": "Amber, vanilla, cinnamon", "Velvet Rose": "Rose, patchouli, musk",
  "Dark Incense": "Incense, cedar, resin", "Noir Musk": "Musk, iris, tonka bean", "Saffron Bloom": "Saffron, jasmine, sandalwood",
  "Ember Wood": "Smoked wood, clove, amber", "White Oud": "Soft oud, bergamot, white musk", "Suede Vetiver": "Suede, vetiver, grapefruit",
  "Rose Élixir": "Damask rose, lychee, musk", "Iris Silk": "Iris, pear, cashmere wood", "Jasmine Veil": "Jasmine, neroli, vanilla",
  "Blush Peony": "Peony, red berries, white musk", "Amber Blossom": "Orange blossom, amber, honey", "White Tuberose": "Tuberose, coconut, sandalwood",
};

export function QuickView({ product, onClose, onBuy }: { product: Product; onClose: () => void; onBuy: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { if (!ref.current?.open) ref.current?.showModal(); }, []);
  return (
    <dialog ref={ref} className="quick-view" aria-label={product.name} onClose={onClose} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="quick-body">
        <img src={product.imageUrl} alt={product.name} width={640} height={800} />
        <div className="quick-info">
          <h3>{product.name}</h3>
          <p>Notes: {notes[product.name] ?? "A signature Essence blend"}</p>
          <p className="price-current">${product.price.toFixed(2)}</p>
          <button className="auth-submit" onClick={onBuy}>Shop Now</button>
          <button className="quick-close" onClick={onClose}>Close</button>
        </div>
      </div>
    </dialog>
  );
}

export type Sort = "default" | "low" | "high";

export const arrange = (list: Product[], query: string, sort: Sort) => {
  const found = list.filter((p) => p.name.toLowerCase().includes(query.trim().toLowerCase()));
  return sort === "default" ? found : [...found].sort((a, b) => (sort === "low" ? a.price - b.price : b.price - a.price));
};
