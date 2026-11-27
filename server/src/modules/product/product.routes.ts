import { Router } from 'express';
import { validate } from '../../middleware/validate';
import type { ProductController } from './product.controller';
import {
  createProductBodySchema,
  createSkuBodySchema,
  listProductsQuerySchema,
  productParamsSchema,
  searchProductsQuerySchema,
  updateProductBodySchema,
  vendorParamsSchema,
} from './product.schemas';

/**
 * Mounted at `/vendors/:vendorId/products`; `mergeParams` exposes the parent
 * `:vendorId` to this router.
 */
export const createProductRouter = (controller: ProductController): Router => {
  const router = Router({ mergeParams: true });

  router.get('/search', validate(vendorParamsSchema, 'params'), validate(searchProductsQuerySchema, 'query'), controller.search);

  router.post('/', validate(vendorParamsSchema, 'params'), validate(createProductBodySchema), controller.create);
  router.get('/', validate(vendorParamsSchema, 'params'), validate(listProductsQuerySchema, 'query'), controller.list);

  router.get('/:productId', validate(productParamsSchema, 'params'), controller.get);
  router.put(
    '/:productId',
    validate(productParamsSchema, 'params'),
    validate(updateProductBodySchema),
    controller.update,
  );
  router.delete('/:productId', validate(productParamsSchema, 'params'), controller.remove);

  router.post(
    '/:productId/skus',
    validate(productParamsSchema, 'params'),
    validate(createSkuBodySchema),
    controller.addSku,
  );

  return router;
};
