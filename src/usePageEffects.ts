import { useEffect } from "react";

/** Scroll reveals, counters, timeline and FAQ behaviour for the content pages. */
export function usePageEffects(route: string) {
  useEffect(() => {
    const all = <T extends HTMLElement>(selector: string) => Array.from(document.querySelectorAll<T>(selector));
    const off = new AbortController();
    const { signal } = off;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(({ isIntersecting, target }) => {
        if (!isIntersecting) return;
        const el = target as HTMLElement;
        el.classList.add("is-visible", "visible", "active");
        if (el.dataset.countTo) el.textContent = el.dataset.countTo + (el.dataset.suffix ?? "");
        observer.unobserve(el);
      });
    }, { threshold: 0.2 });
    all(".reveal, .timeline-step, .stat-number[data-count-to]").forEach((el) => observer.observe(el));

    const timeline = document.querySelector<HTMLElement>(".timeline");
    const progress = document.querySelector<HTMLElement>(".timeline-progress");
    if (timeline && progress) {
      const update = () => {
        const rect = timeline.getBoundingClientRect();
        progress.style.height = `${Math.max(0, Math.min(1, (window.innerHeight * 0.6 - rect.top) / rect.height)) * 100}%`;
      };
      window.addEventListener("scroll", update, { signal, passive: true });
      update();
    }

    const items = all(".faq-item");
    const search = document.querySelector<HTMLInputElement>("#faq-search-input");
    let category = "all";
    const filter = () => {
      const query = search?.value.trim().toLowerCase() ?? "";
      let shown = 0;
      items.forEach((item) => {
        const match = (category === "all" || item.dataset.category === category) && (item.textContent ?? "").toLowerCase().includes(query);
        item.style.display = match ? "" : "none";
        if (match) shown += 1;
      });
      document.querySelector("#faq-empty-state")?.classList.toggle("show", items.length > 0 && shown === 0);
    };
    search?.addEventListener("input", filter, { signal });
    const buttons = all(".faq-cat-btn");
    buttons.forEach((button) => button.addEventListener("click", () => {
      buttons.forEach((b) => b.classList.toggle("active", b === button));
      category = button.dataset.category ?? "all";
      filter();
    }, { signal }));
    items.forEach((item) => item.querySelector(".faq-question")?.addEventListener("click", () => {
      const open = !item.classList.contains("open");
      items.forEach((other) => {
        const active = other === item && open;
        other.classList.toggle("open", active);
        const wrap = other.querySelector<HTMLElement>(".faq-answer-wrap");
        if (wrap) wrap.style.maxHeight = active ? `${wrap.scrollHeight}px` : "0px";
      });
    }, { signal }));

    return () => { off.abort(); observer.disconnect(); };
  }, [route]);
}
