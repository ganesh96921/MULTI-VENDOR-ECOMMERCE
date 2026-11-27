import type { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import type { CategoryService } from './category.service';

export class CategoryController {
  constructor(private readonly service: CategoryService) {}

  list = asyncHandler(async (_req: Request, res: Response) => {
    const categories = await this.service.listCategories();
    res.status(200).json({ data: categories });
  });
}
