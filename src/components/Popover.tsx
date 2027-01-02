import { useEffect, useRef, useState, type ReactNode } from "react";

/** A filter button with a panel. Closes on outside click, Escape, or the Done button. */
export function Popover({ label, active, children }: { label: string; active?: boolean; children: (close: () => void) => ReactNode }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    const escape = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); button.current?.focus(); } };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => { document.removeEventListener("pointerdown", outside); document.removeEventListener("keydown", escape); };
  }, [open]);

  return (
    <div className="popover" ref={ref}>
      <button ref={button} type="button" className={`pill ${active || open ? "active" : ""}`} aria-expanded={open} onClick={() => setOpen(!open)}>
        {label}<span className="caret" aria-hidden="true" />
      </button>
      {open && <div className="popover-panel">{children(() => { setOpen(false); button.current?.focus(); })}</div>}
    </div>
  );
}
