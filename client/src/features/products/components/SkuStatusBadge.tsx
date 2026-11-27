import { Badge } from '@/components/ui/Badge';
import type { SkuStatus } from '@/types';

export function SkuStatusBadge({ status }: { status: SkuStatus }) {
  return status === 'ACTIVE' ? (
    <Badge tone="success">
      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
      Active
    </Badge>
  ) : (
    <Badge tone="neutral">
      <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
      Inactive
    </Badge>
  );
}
