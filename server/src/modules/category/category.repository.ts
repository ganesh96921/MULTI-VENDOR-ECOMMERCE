import type { PrismaClient } from '@prisma/client';

export interface CategoryDto {
  id: number;
  name: string;
  slug: string;
  parentId: number | null;
}

export class CategoryRepository {
  constructor(private readonly db: PrismaClient) {}

  async findAll(): Promise<CategoryDto[]> {
    return this.db.category.findMany({
      select: { id: true, name: true, slug: true, parentId: true },
      orderBy: { name: 'asc' },
    });
  }
}
