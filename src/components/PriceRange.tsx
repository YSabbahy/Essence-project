import { money } from "../catalog";

interface Props { floor: number; ceil: number; min: number | null; max: number | null; onChange: (min: number | null, max: number | null) => void }

/** Two overlaid sliders. A handle resting at either end means "no limit". */
export function PriceRange({ floor, ceil, min, max, onChange }: Props) {
  const low = min ?? floor, high = max ?? ceil;
  const percent = (v: number) => ((v - floor) / Math.max(1, ceil - floor)) * 100;
  const set = (a: number, b: number) => onChange(a <= floor ? null : a, b >= ceil ? null : b);
  return (
    <div className="price-range">
      <div className="price-values"><output>{money(low)}</output><span>to</span><output>{money(high)}</output></div>
      <div className="range-track">
        <div className="range-fill" style={{ left: `${percent(low)}%`, right: `${100 - percent(high)}%` }} />
        <input type="range" aria-label="Lowest price" min={floor} max={ceil} step={5} value={low} onChange={(e) => set(Math.min(+e.target.value, high), high)} />
        <input type="range" aria-label="Highest price" min={floor} max={ceil} step={5} value={high} onChange={(e) => set(low, Math.max(+e.target.value, low))} />
      </div>
    </div>
  );
}
