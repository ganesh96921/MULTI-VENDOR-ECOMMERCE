import { Table, TableBody, TableHead, Td, Th } from '@/components/ui/Table';
import { EmptyState } from '@/components/ui/EmptyState';
import { formatAttributes, formatCurrency, formatDate } from '@/lib/format';
import { SkuStatusBadge } from './SkuStatusBadge';
import type { Sku } from '@/types';

export function SkuTable({ skus }: { skus: Sku[] }) {
  if (skus.length === 0) {
    return (
      <EmptyState
        title="No SKUs yet"
        description="Add a SKU below to start selling this product."
      />
    );
  }

  return (
    <Table>
      <TableHead>
        <tr>
          <Th>Code</Th>
          <Th>Price</Th>
          <Th>Status</Th>
          <Th>Attributes</Th>
          <Th>Created</Th>
        </tr>
      </TableHead>
      <TableBody>
        {skus.map((sku) => (
          <tr key={sku.id} className="hover:bg-slate-50/70">
            <Td className="font-medium text-slate-900">{sku.code}</Td>
            <Td>{formatCurrency(sku.price)}</Td>
            <Td>
              <SkuStatusBadge status={sku.status} />
            </Td>
            <Td className="max-w-xs truncate text-slate-500" title={formatAttributes(sku.attributes)}>
              {formatAttributes(sku.attributes)}
            </Td>
            <Td className="whitespace-nowrap text-slate-500">{formatDate(sku.createdAt)}</Td>
          </tr>
        ))}
      </TableBody>
    </Table>
  );
}
