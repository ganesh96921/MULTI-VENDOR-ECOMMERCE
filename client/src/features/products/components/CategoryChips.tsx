import type { Category } from '@/types';

export interface CategoryChipsProps {
  categories: Category[];
  max?: number;
}

export function CategoryChips({ categories, max = 3 }: CategoryChipsProps) {
  if (!categories || categories.length === 0) {
    return <span className="text-slate-400">—</span>;
  }

  const visible = categories.slice(0, max);
  const overflow = categories.length - visible.length;

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {visible.map((category) => (
        <span key={category.id} className="chip">
          {category.name}
        </span>
      ))}
      {overflow > 0 ? <span className="chip">+{overflow}</span> : null}
    </div>
  );
}
