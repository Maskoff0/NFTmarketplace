import { useState } from "react";

interface FilterSidebarProps {
  onFilterChange: (filters: Record<string, string>) => void;
  filters: Record<string, string>;
}

export function FilterSidebar({ onFilterChange, filters }: FilterSidebarProps) {
  const [open, setOpen] = useState(true);

  return (
    <aside className="hidden md:flex flex-col gap-4 w-64">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-text">Filters</h3>
        <button onClick={() => setOpen(!open)} className="p-1 text-muted hover:text-text">
          {open ? "▲" : "▼"}
        </button>
      </div>
      {open && (
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-muted mb-1">Status</label>
            <select
              value={filters.status || "all"}
              onChange={(e) => onFilterChange({ ...filters, status: e.target.value })}
              className="w-full input text-sm"
            >
              <option value="all">All</option>
              <option value="listed">Listed</option>
              <option value="offer">Has Offer</option>
              <option value="unlisted">Unlisted</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-muted mb-1">Price Range</label>
            <div className="flex gap-2">
              <input
                type="number"
                placeholder="Min"
                value={filters.minPrice || ""}
                onChange={(e) => onFilterChange({ ...filters, minPrice: e.target.value })}
                className="input text-sm flex-1"
              />
              <input
                type="number"
                placeholder="Max"
                value={filters.maxPrice || ""}
                onChange={(e) => onFilterChange({ ...filters, maxPrice: e.target.value })}
                className="input text-sm flex-1"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-muted mb-1">Collection</label>
            <select
              value={filters.collection || "all"}
              onChange={(e) => onFilterChange({ ...filters, collection: e.target.value })}
              className="w-full input text-sm"
            >
              <option value="all">All Collections</option>
              <option value="default">Default Collection</option>
              <option value="demo">Sample Collection</option>
            </select>
          </div>
        </div>
      )}
    </aside>
  );
}
