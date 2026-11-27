import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDeleteProductMutation } from '@/api/catalogApi';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { PageHeader } from '@/components/ui/PageHeader';
import { FullPageSpinner } from '@/components/ui/Spinner';
import { useToast } from '@/components/toast/ToastProvider';
import { getErrorMessage } from '@/lib/errors';
import { ProductFilters } from './components/ProductFilters';
import { ProductsTable } from './components/ProductsTable';
import { PAGE_SIZE, useProductList } from './useProductList';
import type { Product } from '@/types';

export function ProductsListPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const list = useProductList();

  const [productToDelete, setProductToDelete] = useState<Product | null>(null);
  const [deleteProduct, { isLoading: isDeleting }] = useDeleteProductMutation();

  const handleConfirmDelete = async () => {
    if (!productToDelete) return;
    try {
      await deleteProduct(productToDelete.id).unwrap();
      toast.success(`"${productToDelete.name}" was deleted.`);
      setProductToDelete(null);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const hasItems = list.items.length > 0;

  return (
    <div>
      <PageHeader
        title="Products"
        subtitle="Manage your catalog products, their status and SKUs."
        actions={<Button onClick={() => navigate('/admin/products/new')}>New product</Button>}
      />

      <Card className="mb-4 p-4">
        <ProductFilters
          search={list.searchInput}
          onSearchChange={list.setSearchInput}
          status={list.status}
          onStatusChange={list.setStatus}
          isSearching={list.isSearching}
        />
      </Card>

      <Card>
        {list.isLoading ? (
          <FullPageSpinner label="Loading products…" />
        ) : list.isError ? (
          <ErrorState message={getErrorMessage(list.error)} onRetry={list.refetch} />
        ) : !hasItems ? (
          <EmptyState
            title={list.isSearching ? 'No matching products' : 'No products yet'}
            description={
              list.isSearching
                ? 'Try a different search term.'
                : 'Create your first product to get started.'
            }
            action={
              !list.isSearching ? (
                <Button size="sm" onClick={() => navigate('/admin/products/new')}>
                  Create product
                </Button>
              ) : undefined
            }
          />
        ) : (
          <>
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3 text-sm text-slate-500">
              <span>
                {list.isFetching ? 'Updating…' : `${list.items.length} product(s) on this page`}
              </span>
              <span>Page {list.pageIndex + 1}</span>
            </div>

            <ProductsTable
              products={list.items}
              onDelete={setProductToDelete}
              deletingId={isDeleting && productToDelete ? productToDelete.id : null}
            />

            <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3">
              <span className="text-xs text-slate-400">Page size {PAGE_SIZE}</span>
              <div className="flex gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={!list.canPrev || list.isFetching}
                  onClick={list.goPrev}
                >
                  Previous
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={!list.canNext || list.isFetching}
                  onClick={list.goNext}
                >
                  Next
                </Button>
              </div>
            </div>
          </>
        )}
      </Card>

      <ConfirmDialog
        open={Boolean(productToDelete)}
        title="Delete product"
        description={
          productToDelete ? (
            <>
              Are you sure you want to delete{' '}
              <strong className="text-slate-800">{productToDelete.name}</strong>? This performs a
              soft delete and can be undone by the API.
            </>
          ) : null
        }
        confirmLabel="Delete"
        loading={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setProductToDelete(null)}
      />
    </div>
  );
}
