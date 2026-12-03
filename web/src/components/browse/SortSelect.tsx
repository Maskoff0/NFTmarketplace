interface SortSelectProps {
  sort: string;
  onSortChange: (sort: string) => void;
}

export function SortSelect({ sort, onSortChange }: SortSelectProps) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-xs font-medium text-muted">Sort:</span>
      <select
        value={sort}
        onChange={(e) => onSortChange(e.target.value)}
        className="input text-sm"
      >
        <option value="recently-listed">Recently Listed</option>
        <option value="price-low">Price: Low to High</option>
        <option value="price-high">Price: High to Low</option>
      </select>
    </div>
  );
}
