import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useCreateSkuMutation } from '@/api/catalogApi';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { useToast } from '@/components/toast/ToastProvider';
import { getErrorMessage } from '@/lib/errors';
import { parseAttributes, skuFormSchema } from '../schemas';
import type { SkuFormValues } from '../schemas';

const emptySku: SkuFormValues = { code: '', price: '', status: 'ACTIVE', attributes: '' };

export function AddSkuForm({ productId }: { productId: number | string }) {
  const toast = useToast();
  const [createSku, { isLoading }] = useCreateSkuMutation();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<SkuFormValues>({
    resolver: zodResolver(skuFormSchema),
    defaultValues: emptySku,
  });

  const onSubmit = handleSubmit(async (values) => {
    try {
      await createSku({
        productId,
        body: {
          code: values.code,
          price: Number(values.price),
          status: values.status,
          attributes: parseAttributes(values.attributes),
        },
      }).unwrap();
      toast.success('SKU added successfully.');
      reset(emptySku);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  });

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Input
          label="SKU code"
          placeholder="e.g. TSHIRT-RED-M"
          error={errors.code?.message}
          {...register('code')}
        />
        <Input
          label="Price"
          type="text"
          inputMode="decimal"
          placeholder="0.00"
          error={errors.price?.message}
          {...register('price')}
        />
        <Select label="Status" error={errors.status?.message} {...register('status')}>
          <option value="ACTIVE">Active</option>
          <option value="INACTIVE">Inactive</option>
        </Select>
        <div className="flex items-end">
          <Button type="submit" loading={isLoading || isSubmitting} className="w-full">
            Add SKU
          </Button>
        </div>
      </div>

      <Textarea
        label="Attributes (JSON, optional)"
        placeholder='{ "color": "red", "size": "M" }'
        className="font-mono text-xs"
        error={errors.attributes?.message}
        {...register('attributes')}
      />
    </form>
  );
}
