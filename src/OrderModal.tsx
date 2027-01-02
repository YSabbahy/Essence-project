import { useEffect, useRef, useState, type FormEvent } from "react";
import { DEMO, DEMO_MESSAGE, post, type Product } from "./api";

const fields = [["name", "Full Name", "text"], ["email", "Email", "email"], ["phone", "Phone Number", "tel"], ["address", "Shipping Address", "text"]] as const;

export function OrderModal({ product, quantity = 1, onClose, onOrdered }: { product: Product; quantity?: number; onClose: () => void; onOrdered: () => void }) {
  const [form, setForm] = useState({ name: "", email: "", phone: "", address: "" });
  const [qty, setQty] = useState(quantity);
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState("");
  // Retrying the same details reuses the key, so the server records the order once.
  const attempt = useRef({ body: "", key: "" });
  const clamp = (n: number) => Math.min(20, product.stock ?? 20, Math.max(1, Math.trunc(n) || 1));

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    document.body.classList.add("nav-locked");
    document.getElementById("order-name")?.focus();
    return () => {
      document.body.classList.remove("nav-locked");
      opener?.focus();
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  useEffect(() => {
    if (status !== "done") return;
    const t = setTimeout(onClose, 2200);
    return () => clearTimeout(t);
  }, [status, onClose]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const { name, email, phone, address } = form;
    if (Object.values(form).some((v) => !v.trim())) return setError("Please fill in all fields.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setError("Please enter a valid email address.");
    if (phone.replace(/\D/g, "").length < 8) return setError("Please enter a valid phone number.");
    if (DEMO) return setError(DEMO_MESSAGE);
    setError("");
    setStatus("sending");
    try {
      const order = { productId: product.id, quantity: qty, customerName: name.trim(), email: email.trim(), phone: phone.trim(), address: address.trim() };
      const body = JSON.stringify(order);
      if (attempt.current.body !== body) attempt.current = { body, key: crypto.randomUUID() };
      await post("orders", order, { "Idempotency-Key": attempt.current.key });
      setStatus("done");
      onOrdered();
    } catch (err) {
      setStatus("idle");
      const soldOut = err instanceof Error && err.message.endsWith("409");
      setError(soldOut ? "Sorry, there is not enough stock for this quantity." : "Could not send your order. Please try again.");
    }
  }

  return (
    <div id="order-modal-overlay" className="open" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="order-modal" role="dialog" aria-modal="true" aria-label="Complete your order">
        <button className="order-modal-close" aria-label="Close modal" onClick={onClose}><i className="fas fa-times" /></button>
        {status === "done" ? (
          <div className="order-modal-success"><i className="fas fa-circle-check" /><h3>Order Placed!</h3><p>Thank you for your order. We will contact you shortly.</p></div>
        ) : (
          <form onSubmit={submit} noValidate>
            <h3 className="order-modal-title">Complete Your Order</h3>
            <p className="order-modal-product">Product: {product.name} (${product.price.toFixed(2)})</p>
            {fields.map(([key, label, type]) => (
              <div className="form-group" key={key}>
                <label htmlFor={`order-${key}`}>{label}</label>
                <input id={`order-${key}`} type={type} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
              </div>
            ))}
            <div className="form-group">
              <label htmlFor="order-qty">Quantity</label>
              <div className="qty-row">
                <button type="button" className="qty-btn" onClick={() => setQty(clamp(qty - 1))}>-</button>
                <input id="order-qty" type="number" min={1} max={Math.min(20, product.stock ?? 20)} value={qty} onChange={(e) => setQty(clamp(Number(e.target.value)))} />
                <button type="button" className="qty-btn" onClick={() => setQty(clamp(qty + 1))}>+</button>
              </div>
            </div>
            <div className="order-modal-total"><span>Total:</span><span>${(product.price * qty).toFixed(2)}</span></div>
            <p className="form-error" role="alert">{error}</p>
            <button type="submit" className="auth-submit" disabled={status === "sending"}>Confirm Order</button>
          </form>
        )}
      </div>
    </div>
  );
}
