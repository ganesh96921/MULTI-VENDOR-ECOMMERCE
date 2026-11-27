import { useNavigate, useParams } from 'react-router-dom';
import { useGetProductQuery } from '@/api/catalogApi';
import { Button } from '@/components/ui/Button';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { ErrorState } from '@/components/ui/ErrorState';
import { FullPageSpinner } from '@/components/ui/Spinner';
import { getErrorMessage } from '@/lib/errors';
import { formatDateTime } from '@/lib/format';
import { AddSkuForm } from './components/AddSkuForm';
import { CategoryChips } from './components/CategoryChips';
import { ProductStatusBadge } from './components/ProductStatusBadge';
import { SkuTable } from './components/SkuTable';

export function ProductDetailPage() {
  const { productId } = useParams<{ productId: string }>();
  const navigate = useNavigate();

  const { data: product, isLoading, isError, error, refetch } = useGetProductQuery(
    productId ?? '',
    { skip: !productId },
  );

  if (!productId) {
    return <ErrorState title="Product not found" message="No product id was provided." />;
  }

  if (isLoading) {
    return <FullPageSpinner label="Loading product…" />;
  }

  if (isError || !product) {
    return (
      <ErrorState
        title="Unable to load product"
        message={getErrorMessage(error)}
        onRetry={refetch}
      />
    );
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => navigate('/')}
        className="mb-4 inline-flex items-center gap-1 text-sm font-medium text-slate-500 transition hover:text-slate-800"
      >
        <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4" aria-hidden="true">
          <path d="M15 18l-6-6 6-6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
        Back to products
      </button>

      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-bold tracking-tight text-slate-900">{product.name}</h1>
            <ProductStatusBadge status={product.status} />
          </div>
          <p className="mt-1 text-sm text-slate-500">Product #{product.id}</p>
        </div>
        <Button onClick={() => navigate(`/admin/products/${product.id}/edit`)}>Edit product</Button>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <h2 className="text-sm font-semibold text-slate-800">Details</h2>
          </CardHeader>
          <CardBody className="space-y-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                Description
              </p>
              <p className="mt-1 whitespace-pre-line text-sm text-slate-700">
                {product.description?.trim() ? product.description : 'No description provided.'}
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                Categories
              </p>
              <div className="mt-1.5">
                <CategoryChips categories={product.categories} max={12} />
              </div>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <h2 className="text-sm font-semibold text-slate-800">Metadata</h2>
          </CardHeader>
          <CardBody>
            <dl className="space-y-3 text-sm">
              <div className="flex items-center justify-between gap-4">
                <dt className="text-slate-500">Vendor</dt>
                <dd className="font-medium text-slate-800">#{product.vendorId}</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-slate-500">SKUs</dt>
                <dd className="font-medium text-slate-800">{product.skus.length}</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-slate-500">Created</dt>
                <dd className="font-medium text-slate-800">{formatDateTime(product.createdAt)}</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-slate-500">Updated</dt>
                <dd className="font-medium text-slate-800">{formatDateTime(product.updatedAt)}</dd>
              </div>
            </dl>
          </CardBody>
        </Card>
      </div>

      <Card className="mt-4">
        <CardHeader>
          <h2 className="text-sm font-semibold text-slate-800">SKUs ({product.skus.length})</h2>
        </CardHeader>
        <SkuTable skus={product.skus} />
      </Card>

      <Card className="mt-4">
        <CardHeader>
          <h2 className="text-sm font-semibold text-slate-800">Add SKU</h2>
        </CardHeader>
        <CardBody>
          <AddSkuForm productId={product.id} />
        </CardBody>
      </Card>
    </div>
  );
}
