import { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate, useParams } from 'react-router-dom';
import { useCreateProductMutation, useGetProductQuery, useUpdateProductMutation } from '@/api/catalogApi';
import { Button } from '@/components/ui/Button';
import { Card, CardBody } from '@/components/ui/Card';
import { ErrorState } from '@/components/ui/ErrorState';
import { Input } from '@/components/ui/Input';
import { PageHeader } from '@/components/ui/PageHeader';
import { Select } from '@/components/ui/Select';
import { FullPageSpinner } from '@/components/ui/Spinner';
import { Textarea } from '@/components/ui/Textarea';
import { useToast } from '@/components/toast/ToastProvider';
import { getErrorMessage } from '@/lib/errors';
import { buildProductImagePrompt } from '@/lib/productImage';
import { generatedImage } from '@/storefront/lib/images';
import { CategoryMultiSelect } from './components/CategoryMultiSelect';
import { productFormSchema } from './schemas';
import type { ProductFormValues } from './schemas';
import type { CreateProductInput } from '@/types';

export interface ProductFormPageProps {
  mode: 'create' | 'edit';
}

const defaultValues: ProductFormValues = {
  name: '',
  description: '',
  imagePrompt: '',
  status: 'DRAFT',
  categoryIds: [],
};

export function ProductFormPage({ mode }: ProductFormPageProps) {
  const isEdit = mode === 'edit';
  const { productId } = useParams<{ productId: string }>();
  const navigate = useNavigate();
  const toast = useToast();

  const {
    data: product,
    isLoading: isLoadingProduct,
    isError,
    error: loadError,
    refetch,
  } = useGetProductQuery(productId ?? '', { skip: !isEdit || !productId });

  const [createProduct, { isLoading: isCreating }] = useCreateProductMutation();
  const [updateProduct, { isLoading: isUpdating }] = useUpdateProductMutation();

  const {
    register,
    handleSubmit,
    control,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues,
  });

  useEffect(() => {
    if (isEdit && product) {
      reset({
        name: product.name,
        description: product.description ?? '',
        imagePrompt: product.imagePrompt ?? '',
        status: product.status,
        categoryIds: product.categories.map((category) => category.id),
      });
    }
  }, [isEdit, product, reset]);

  const nameValue = watch('name');
  const descriptionValue = watch('description');
  const imagePromptValue = watch('imagePrompt');
  const effectiveImagePrompt =
    imagePromptValue.trim() || buildProductImagePrompt(nameValue, descriptionValue);

  const onSubmit = handleSubmit(async (values) => {
    const payload: CreateProductInput = {
      name: values.name,
      description: values.description.trim() ? values.description : undefined,
      imagePrompt: values.imagePrompt.trim()
        ? values.imagePrompt.trim()
        : buildProductImagePrompt(values.name, values.description),
      status: values.status,
      categoryIds: values.categoryIds,
    };

    try {
      if (isEdit && productId) {
        const updated = await updateProduct({ productId, body: payload }).unwrap();
        toast.success('Product updated successfully.');
        navigate(`/admin/products/${updated.id}`);
      } else {
        const created = await createProduct(payload).unwrap();
        toast.success('Product created successfully.');
        navigate(`/admin/products/${created.id}`);
      }
    } catch (submitError) {
      toast.error(getErrorMessage(submitError));
    }
  });

  if (isEdit && isLoadingProduct) {
    return <FullPageSpinner label="Loading product…" />;
  }

  if (isEdit && (isError || (!isLoadingProduct && !product))) {
    return (
      <ErrorState
        title="Unable to load product"
        message={getErrorMessage(loadError)}
        onRetry={refetch}
      />
    );
  }

  const busy = isCreating || isUpdating || isSubmitting;

  return (
    <div>
      <PageHeader
        title={isEdit ? 'Edit product' : 'New product'}
        subtitle={
          isEdit
            ? 'Update the product details below.'
            : 'Fill in the details to create a new product.'
        }
      />

      <form onSubmit={onSubmit} noValidate>
        <Card>
          <CardBody className="space-y-5">
            <Input
              label="Name"
              placeholder="e.g. Cotton T-Shirt"
              error={errors.name?.message}
              disabled={busy}
              {...register('name')}
            />

            <Textarea
              label="Description"
              placeholder="Describe the product…"
              rows={5}
              error={errors.description?.message}
              disabled={busy}
              {...register('description')}
            />

            <div className="grid gap-5 sm:grid-cols-2">
              <Select label="Status" error={errors.status?.message} disabled={busy} {...register('status')}>
                <option value="DRAFT">Draft</option>
                <option value="ACTIVE">Active</option>
                <option value="ARCHIVED">Archived</option>
              </Select>
            </div>

            <Controller
              control={control}
              name="categoryIds"
              render={({ field, fieldState }) => (
                <CategoryMultiSelect
                  value={field.value}
                  onChange={field.onChange}
                  error={fieldState.error?.message}
                  disabled={busy}
                />
              )}
            />

            <div className="border-t border-surface-border pt-5">
              <div className="grid gap-5 sm:grid-cols-[180px_1fr] sm:items-start">
                <div className="overflow-hidden rounded-xl border border-surface-border bg-surface-muted">
                  <div className="aspect-square w-full">
                    {effectiveImagePrompt ? (
                      <img
                        src={generatedImage(effectiveImagePrompt)}
                        alt="Product image preview"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center p-4 text-center text-xs text-slate-400">
                        Enter a product name to generate an image.
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-1">
                  <Textarea
                    label="Image prompt"
                    placeholder="Leave blank to auto-generate from the product name and description…"
                    rows={4}
                    error={errors.imagePrompt?.message}
                    disabled={busy}
                    {...register('imagePrompt')}
                  />
                  <p className="text-xs text-slate-500">
                    The product photo is generated automatically from this prompt and shown on the
                    storefront. Clear the field to auto-generate it from the name and description.
                  </p>
                </div>
              </div>
            </div>
          </CardBody>
        </Card>

        <div className="mt-4 flex items-center justify-end gap-2">
          <Button type="button" variant="secondary" onClick={() => navigate(-1)} disabled={busy}>
            Cancel
          </Button>
          <Button type="submit" loading={busy}>
            {isEdit ? 'Save changes' : 'Create product'}
          </Button>
        </div>
      </form>
    </div>
  );
}
