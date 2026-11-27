import { Router } from 'express';
import { validate } from '../../middleware/validate';
import type { ReturnController } from './return.controller';
import {
  createReturnBodySchema,
  listReturnsQuerySchema,
  returnReferenceParamSchema,
  updateReturnStatusBodySchema,
} from './return.schemas';

/** Mounted at `/returns`. Returns & refunds for placed orders. */
export const createReturnRouter = (controller: ReturnController): Router => {
  const router = Router();

  router.post('/', validate(createReturnBodySchema), controller.create);
  router.get('/', validate(listReturnsQuerySchema, 'query'), controller.list);
  router.get('/:reference', validate(returnReferenceParamSchema, 'params'), controller.get);
  router.patch(
    '/:reference/status',
    validate(returnReferenceParamSchema, 'params'),
    validate(updateReturnStatusBodySchema),
    controller.updateStatus,
  );

  return router;
};
