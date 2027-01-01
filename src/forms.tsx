import { useState, type FormEvent } from "react";
import { API, DEMO, DEMO_MESSAGE } from "./api";

type Field = { name: string; label: string; type: string };
const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function Form({ id, fields, button, path, onDone }: { id: string; fields: Field[]; button: string; path: string; onDone: (data: { username?: string }) => void }) {
  const [values, setValues] = useState<Record<string, string>>({ subject: "order" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (fields.some((f) => !values[f.name]?.trim())) return setError("Please fill in all fields.");
    if (fields.some((f) => f.type === "email" && !email.test(values[f.name].trim()))) return setError("Please enter a valid email address.");
    if (DEMO) return setError(DEMO_MESSAGE);
    setError("");
    setBusy(true);
    try {
      const res = await fetch(`${API}/${path}`, { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify(values) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) setError(data.message ?? "Please check your details and try again.");
      else onDone(data);
    } catch {
      setError("Could not reach the server.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form id={id} onSubmit={submit} noValidate>
      {fields.map((f) => {
        const props = { id: `${id}-${f.name}`, value: values[f.name] ?? "", onChange: (e: { target: { value: string } }) => setValues({ ...values, [f.name]: e.target.value }) };
        return (
          <div className="form-group" key={f.name}>
            <label htmlFor={props.id}>{f.label}</label>
            {f.type === "textarea" ? <textarea rows={5} {...props} />
              : f.type === "select" ? (
                <select {...props}>
                  <option value="order">Order Question</option>
                  <option value="product">Product / Scent Advice</option>
                  <option value="returns">Shipping &amp; Returns</option>
                  <option value="partnership">Partnership / Press</option>
                  <option value="other">Something Else</option>
                </select>
              ) : <input type={f.type} {...props} />}
          </div>
        );
      })}
      <p className="form-error" role="alert">{error}</p>
      <button type="submit" className="auth-submit" disabled={busy}>{button}</button>
    </form>
  );
}

const username = { name: "username", label: "Username", type: "text" };
const mail = { name: "email", label: "Email", type: "email" };
const password = { name: "password", label: "Password", type: "password" };

export function LoginForm() {
  return <Form id="login-form" path="auth/login" button="Sign In" fields={[username, password]} onDone={() => { location.hash = "/"; }} />;
}

export function RegisterForm() {
  return <Form id="register-form" path="auth/register" button="Create Account" fields={[username, mail, password]} onDone={() => { location.hash = "/login"; }} />;
}

export function ContactForm() {
  const [sent, setSent] = useState(false);
  if (sent) return <p role="status">Thank you. Your message has been sent.</p>;
  return <Form id="contact-form" path="contact" button="Send Message" onDone={() => setSent(true)}
    fields={[{ name: "name", label: "Full Name", type: "text" }, mail, { name: "subject", label: "Subject", type: "select" }, { name: "message", label: "Message", type: "textarea" }]} />;
}
