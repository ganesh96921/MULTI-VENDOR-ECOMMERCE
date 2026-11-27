import { Link } from 'react-router-dom';
import { Table, TableBody, TableHead, Td, Th } from '@/components/ui/Table';
import { formatDate, formatPriceRange } from '@/lib/format';
import { CategoryChips } from './CategoryChips';
import { ProductStatusBadge } from './ProductStatusBadge';
import type { Product } from '@/types';

export interface ProductsTableProps {
  products: Product[];
  onDelete: (product: Product) => void;
  deletingId?: number | string | null;
}

export function ProductsTable({ products, onDelete, deletingId }: ProductsTableProps) {
  return (
    <Table>
      <TableHead>
        <tr>
          <Th>Product</Th>
          <Th>Status</Th>
          <Th>Categories</Th>
          <Th className="text-right">SKUs</Th>
          <Th>Price range</Th>
          <Th>Created</Th>
          <Th className="text-right">Actions</Th>
        </tr>
      </TableHead>
      <TableBody>
        {products.map((product) => (
          <tr key={product.id} className="transition hover:bg-slate-50/70">
            <Td>
              <Link
                to={`/admin/products/${product.id}`}
                className="font-semibold text-slate-900 hover:text-brand-700"
              >
                {product.name}
              </Link>
              <p className="text-xs text-slate-400">#{product.id}</p>
            </Td>
            <Td>
              <ProductStatusBadge status={product.status} />
            </Td>
            <Td>
              <CategoryChips categories={product.categories} />
            </Td>
            <Td className="text-right tabular-nums">{product.skus.length}</Td>
            <Td className="whitespace-nowrap">{formatPriceRange(product.skus)}</Td>
            <Td className="whitespace-nowrap text-slate-500">{formatDate(product.createdAt)}</Td>
            <Td>
              <div className="flex items-center justify-end gap-1">
                <Link
                  to={`/admin/products/${product.id}`}
                  className="rounded-md px-2 py-1 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
                >
                  View
                </Link>
                <Link
                  to={`/admin/products/${product.id}/edit`}
                  className="rounded-md px-2 py-1 text-xs font-semibold text-brand-600 transition hover:bg-brand-50"
                >
                  Edit
                </Link>
                <button
                  type="button"
                  onClick={() => onDelete(product)}
                  disabled={deletingId === product.id}
                  className="rounded-md px-2 py-1 text-xs font-semibold text-rose-600 transition hover:bg-rose-50 disabled:opacity-50"
                >
                  Delete
                </button>
              </div>
            </Td>
          </tr>
        ))}
      </TableBody>
    </Table>
  );
}
