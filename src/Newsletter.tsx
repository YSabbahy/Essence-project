import { useState, type FormEvent } from "react";
import { DEMO, DEMO_MESSAGE, post } from "./api";

export function Newsletter() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (DEMO) return setMessage(DEMO_MESSAGE);
    try {
      await post("newsletter", { email: email.trim() });
      setMessage("Thanks for subscribing!");
      setEmail("");
    } catch { setMessage("Could not subscribe. Please try again."); }
  }
  return (
    <form id="newsletter-form" onSubmit={submit}>
      <label htmlFor="newsletter-email" className="visually-hidden">Email address</label>
      <input type="email" id="newsletter-email" placeholder="Your email address" required value={email} onChange={(e) => setEmail(e.target.value)} />
      <button type="submit">Subscribe</button>
      <p role="status">{message}</p>
    </form>
  );
}
