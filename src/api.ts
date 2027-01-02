export interface Product { id: number; name: string; category: "Men" | "Women"; price: number; oldPrice: number | null; imageUrl: string; stock?: number }
export interface Order { productId: number; quantity: number; customerName: string; email: string; phone: string; address: string }

export const API = import.meta.env.VITE_API_URL || "/api";

/** GitHub Pages serves only the front end: a demo unless VITE_API_URL points at a hosted API. */
export const DEMO = location.hostname.endsWith("github.io") && !import.meta.env.VITE_API_URL;
export const DEMO_MESSAGE = "This online demo has no server. This form works when you run the project locally.";

export async function getProducts(): Promise<Product[]> {
  const res = await fetch(`${API}/products`);
  if (!res.ok) throw new Error("Could not load products");
  return res.json();
}

export async function post(path: "orders" | "newsletter", body: Order | { email: string }, headers: Record<string, string> = {}): Promise<void> {
  const res = await fetch(`${API}/${path}`, { method: "POST", credentials: "include", headers: { "Content-Type": "application/json", ...headers }, body: JSON.stringify(body) });
  if (!res.ok) throw new Error(`Request failed: ${res.status}`);
}
