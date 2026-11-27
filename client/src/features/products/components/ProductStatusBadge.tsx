import { Badge } from '@/components/ui/Badge';
import type { BadgeTone } from '@/components/ui/Badge';
import type { ProductStatus } from '@/types';

const statusConfig: Record<ProductStatus, { tone: BadgeTone; dot: string; label: string }> = {
  DRAFT: { tone: 'warning', dot: 'bg-amber-500', label: 'Draft' },
  ACTIVE: { tone: 'success', dot: 'bg-emerald-500', label: 'Active' },
  ARCHIVED: { tone: 'neutral', dot: 'bg-slate-400', label: 'Archived' },
};

export function ProductStatusBadge({ status }: { status: ProductStatus }) {
  const config = statusConfig[status];
  return (
    <Badge tone={config.tone}>
      <span className={`h-1.5 w-1.5 rounded-full ${config.dot}`} />
      {config.label}
    </Badge>
  );
}
