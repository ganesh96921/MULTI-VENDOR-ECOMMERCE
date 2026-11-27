import type { CategoryRepository, CategoryDto } from './category.repository';

export class CategoryService {
  constructor(private readonly repository: CategoryRepository) {}

  listCategories(): Promise<CategoryDto[]> {
    return this.repository.findAll();
  }
}
