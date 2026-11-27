import { Router } from 'express';
import type { CategoryController } from './category.controller';

/** Mounted at `/categories`. Read-only reference data for the catalog. */
export const createCategoryRouter = (controller: CategoryController): Router => {
  const router = Router();
  router.get('/', controller.list);
  return router;
};
