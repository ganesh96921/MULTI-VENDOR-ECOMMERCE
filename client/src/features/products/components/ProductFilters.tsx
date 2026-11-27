import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import type { StatusFilter } from '../useProductList';

export interface ProductFiltersProps {
  search: string;
  onSearchChange: (value: string) => void;
  status: StatusFilter;
  onStatusChange: (value: StatusFilter) => void;
  isSearching: boolean;
}

export function ProductFilters({
  search,
  onSearchChange,
  status,
  onStatusChange,
  isSearching,
}: ProductFiltersProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
      <div className="sm:max-w-sm sm:flex-1">
        <Input
          label="Search"
          type="search"
          placeholder="Search products by name…"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
        />
      </div>
      <div className="sm:w-48">
        <Select
          label="Status"
          value={status}
          disabled={isSearching}
          onChange={(event) => onStatusChange(event.target.value as StatusFilter)}
          hint={isSearching ? 'Status filter is ignored while searching.' : undefined}
        >
          <option value="ALL">All statuses</option>
          <option value="DRAFT">Draft</option>
          <option value="ACTIVE">Active</option>
          <option value="ARCHIVED">Archived</option>
        </Select>
      </div>
    </div>
  );
}
