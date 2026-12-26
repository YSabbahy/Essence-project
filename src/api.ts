export interface Product { id: number; name: string; category: "Men" | "Women"; price: number; oldPrice: number; imageUrl: string }
export interface Order { productId: number; quantity: number; customerName: string; email: string; phone: string; address: string }

const API = import.meta.env.VITE_API_URL ?? "http://localhost:5274/api";

export async function getProducts(): Promise<Product[]> {
  const res = await fetch(`${API}/products`);
  if (!res.ok) throw new Error("Could not load products");
  return res.json();
}

export async function post(path: "orders" | "newsletter", body: Order | { email: string }): Promise<void> {
  const res = await fetch(`${API}/${path}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  if (!res.ok) throw new Error(`Request failed: ${res.status}`);
}
