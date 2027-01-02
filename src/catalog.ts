import type { Product } from "./api";
import { details } from "./data/details";

export type Category = "all" | Product["category"];
export type Sort = "featured" | "low" | "high" | "name";
export interface Filters { query: string; category: Category; families: string[]; min: number | null; max: number | null; sort: Sort }

export const noFilters: Filters = { query: "", category: "all", families: [], min: null, max: null, sort: "featured" };

export const sortLabels: Record<Sort, string> = {
  featured: "Featured", low: "Price: low to high", high: "Price: high to low", name: "Name: A to Z",
};

export const detailsOf = (p: Product) => details[p.name];

const plain = (text: string) => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
export const slug = (name: string) => plain(name).replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
export const productUrl = (p: Product) => `#/product/${slug(p.name)}`;

export const money = (value: number) => `$${value.toFixed(2)}`;
export const onSale = (p: Product): p is Product & { oldPrice: number } => p.oldPrice != null && p.oldPrice > p.price;
export const soldOut = (p: Product) => p.stock === 0;

/** Matches every typed word against name, brand, family and notes, ignoring accents. */
function matches(p: Product, query: string) {
  const d = detailsOf(p);
  const text = plain([p.name, d?.brand, d?.family, ...(d ? [...d.top, ...d.heart, ...d.base] : [])].join(" "));
  return plain(query).split(/\s+/).every((word) => text.includes(word));
}

export function applyFilters(products: Product[], f: Filters) {
  const found = products.filter((p) =>
    (f.category === "all" || p.category === f.category) &&
    (f.families.length === 0 || f.families.includes(detailsOf(p)?.family ?? "")) &&
    (f.min === null || p.price >= f.min) &&
    (f.max === null || p.price <= f.max) &&
    matches(p, f.query));
  if (f.sort === "low") return found.sort((a, b) => a.price - b.price);
  if (f.sort === "high") return found.sort((a, b) => b.price - a.price);
  if (f.sort === "name") return found.sort((a, b) => a.name.localeCompare(b.name));
  return found;
}
