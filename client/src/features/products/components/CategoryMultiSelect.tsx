import { Spinner } from '@/components/ui/Spinner';
import { cn } from '@/lib/cn';
import { getErrorMessage } from '@/lib/errors';
import { useGetCategoriesQuery } from '@/features/categories/categoriesApi';

export interface CategoryMultiSelectProps {
  value: number[];
  onChange: (value: number[]) => void;
  error?: string;
  disabled?: boolean;
}

export function CategoryMultiSelect({ value, onChange, error, disabled }: CategoryMultiSelectProps) {
  const { data: categories, isLoading, isError, error: queryError } = useGetCategoriesQuery();

  const toggle = (id: number) => {
    if (disabled) return;
    onChange(value.includes(id) ? value.filter((item) => item !== id) : [...value, id]);
  };

  return (
    <div>
      <span className="field-label">Categories</span>
      <div
        className={cn(
          'max-h-48 overflow-y-auto rounded-lg border bg-white p-2 shadow-sm',
          error ? 'border-rose-400' : 'border-slate-300',
          disabled && 'bg-slate-50',
        )}
      >
        {isLoading ? (
          <div className="flex items-center gap-2 px-2 py-3 text-sm text-slate-500">
            <Spinner className="h-4 w-4" /> Loading categories…
          </div>
        ) : null}

        {isError ? (
          <p className="px-2 py-3 text-sm text-rose-600">{getErrorMessage(queryError)}</p>
        ) : null}

        {categories && categories.length === 0 ? (
          <p className="px-2 py-3 text-sm text-slate-500">No categories available.</p>
        ) : null}

        {categories?.map((category) => {
          const checked = value.includes(category.id);
          return (
            <label
              key={category.id}
              className={cn(
                'flex cursor-pointer items-center gap-3 rounded-md px-2 py-1.5 text-sm transition',
                disabled ? 'cursor-not-allowed' : 'hover:bg-slate-50',
              )}
            >
              <input
                type="checkbox"
                className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                checked={checked}
                disabled={disabled}
                onChange={() => toggle(category.id)}
              />
              <span className="font-medium text-slate-700">{category.name}</span>
              <span className="text-xs text-slate-400">{category.slug}</span>
            </label>
          );
        })}
      </div>
      {error ? <p className="field-error">{error}</p> : null}
    </div>
  );
}
