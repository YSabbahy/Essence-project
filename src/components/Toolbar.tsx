import type { Product } from "../api";
import { detailsOf, money, noFilters, sortLabels, type Category, type Filters, type Sort } from "../catalog";
import { Popover } from "./Popover";
import { PriceRange } from "./PriceRange";

const categories: [Category, string][] = [["all", "All"], ["Men", "For Him"], ["Women", "For Her"]];

export function Toolbar({ products, filters: f, count, onChange }: { products: Product[]; filters: Filters; count: number; onChange: (f: Filters) => void }) {
  const set = (patch: Partial<Filters>) => onChange({ ...f, ...patch });
  const prices = products.map((p) => p.price);
  // Rounded to the slider step so both handles can reach the ends.
  const floor = Math.floor(Math.min(...prices) / 5) * 5, ceil = Math.ceil(Math.max(...prices) / 5) * 5;
  const families = [...new Set(products.map((p) => detailsOf(p)?.family).filter((x): x is NonNullable<typeof x> => !!x))].sort();
  const toggle = (name: string) => set({ families: f.families.includes(name) ? f.families.filter((x) => x !== name) : [...f.families, name] });
  const priced = f.min !== null || f.max !== null;

  const chips: [string, () => void][] = [
    ...(f.query.trim() ? [[`“${f.query.trim()}”`, () => set({ query: "" })] as [string, () => void]] : []),
    ...f.families.map((name): [string, () => void] => [name, () => toggle(name)]),
    ...(priced ? [[`${money(f.min ?? floor)} – ${money(f.max ?? ceil)}`, () => set({ min: null, max: null })] as [string, () => void]] : []),
  ];

  return (
    <div className="toolbar">
      <div className="search-box" role="search">
        <i className="fas fa-magnifying-glass" />
        <input id="catalog-search" type="search" aria-label="Search perfumes" placeholder="Search by name, brand or note" autoComplete="off" value={f.query} onChange={(e) => set({ query: e.target.value })} />
        {f.query && <button type="button" aria-label="Clear search" onClick={() => { set({ query: "" }); document.getElementById("catalog-search")?.focus(); }}><i className="fas fa-times" /></button>}
      </div>

      <div className="toolbar-row">
        <div className="segmented" role="group" aria-label="Category">
          {categories.map(([id, label]) => <button key={id} type="button" aria-pressed={f.category === id} onClick={() => set({ category: id })}>{label}</button>)}
        </div>
        <div className="toolbar-filters">
          <Popover label="Price" active={priced}>
            {(close) => (
              <>
                <PriceRange floor={floor} ceil={ceil} min={f.min} max={f.max} onChange={(min, max) => set({ min, max })} />
                <div className="popover-footer">
                  <button type="button" className="text-btn" onClick={() => set({ min: null, max: null })}>Reset</button>
                  <button type="button" className="btn btn-solid" onClick={close}>Done</button>
                </div>
              </>
            )}
          </Popover>
          <Popover label="Scent family" active={f.families.length > 0}>
            {() => families.map((name) => (
              <label className="option" key={name}>
                <input type="checkbox" checked={f.families.includes(name)} onChange={() => toggle(name)} /><span>{name}</span>
              </label>
            ))}
          </Popover>
          <Popover label={`Sort: ${sortLabels[f.sort]}`}>
            {(close) => (Object.keys(sortLabels) as Sort[]).map((key) => (
              <button type="button" className="option" key={key} aria-pressed={f.sort === key} onClick={() => { set({ sort: key }); close(); }}>
                <span>{sortLabels[key]}</span>{f.sort === key && <i className="fas fa-check" />}
              </button>
            ))}
          </Popover>
        </div>
      </div>

      <div className="toolbar-status">
        <p role="status">{count} {count === 1 ? "fragrance" : "fragrances"}</p>
        {chips.map(([label, remove]) => <button type="button" className="chip" key={label} aria-label={`Remove filter ${label}`} onClick={remove}>{label}<i className="fas fa-times" /></button>)}
        {chips.length > 0 && <button type="button" className="text-btn" onClick={() => onChange({ ...noFilters, category: f.category, sort: f.sort })}>Clear all</button>}
      </div>
    </div>
  );
}
