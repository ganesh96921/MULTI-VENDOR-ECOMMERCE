import type { Prisma, PrismaClient, ProductStatus, Sku, SkuStatus, Vendor } from '@prisma/client';
import type { Cursor } from '../../utils/pagination';

/** Relations always loaded for a product so the mapper can build a full DTO. */
export const PRODUCT_INCLUDE = {
  vendor: true,
  categories: { orderBy: { name: 'asc' } },
  skus: { orderBy: { id: 'asc' } },
} satisfies Prisma.ProductInclude;

export type ProductWithRelations = Prisma.ProductGetPayload<{ include: typeof PRODUCT_INCLUDE }>;

export interface FindProductPageParams {
  vendorId: number;
  limit: number;
  cursor?: Cursor;
  status?: ProductStatus;
  search?: string;
}

export interface CreateProductData {
  vendorId: number;
  name: string;
  description: string | null;
  imagePrompt: string | null;
  status: ProductStatus;
  categoryIds?: number[];
}

export interface UpdateProductData {
  name?: string;
  description?: string | null;
  imagePrompt?: string | null;
  status?: ProductStatus;
  categoryIds?: number[];
}

export interface CreateSkuData {
  productId: number;
  code: string;
  price: number;
  attributes: Record<string, unknown>;
  status: SkuStatus;
}

/**
 * Data-access layer for the catalog. Owns all Prisma queries so the service
 * layer stays free of persistence concerns.
 */
export class ProductRepository {
  constructor(private readonly db: PrismaClient) {}

  async findVendorById(vendorId: number): Promise<Vendor | null> {
    return this.db.vendor.findUnique({ where: { id: vendorId } });
  }

  async findPage(params: FindProductPageParams): Promise<ProductWithRelations[]> {
    return this.db.product.findMany({
      where: this.buildWhere(params),
      include: PRODUCT_INCLUDE,
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      take: params.limit + 1,
    });
  }

  async findById(vendorId: number, productId: number): Promise<ProductWithRelations | null> {
    return this.db.product.findFirst({
      where: { id: productId, vendorId, deletedAt: null },
      include: PRODUCT_INCLUDE,
    });
  }

  async create(data: CreateProductData): Promise<ProductWithRelations> {
    return this.db.product.create({
      data: {
        vendorId: data.vendorId,
        name: data.name,
        description: data.description,
        imagePrompt: data.imagePrompt,
        status: data.status,
        categories:
          data.categoryIds && data.categoryIds.length > 0
            ? { connect: data.categoryIds.map((id) => ({ id })) }
            : undefined,
      },
      include: PRODUCT_INCLUDE,
    });
  }

  async update(productId: number, data: UpdateProductData): Promise<ProductWithRelations> {
    return this.db.product.update({
      where: { id: productId },
      data: {
        name: data.name,
        description: data.description,
        imagePrompt: data.imagePrompt,
        status: data.status,
        categories: data.categoryIds
          ? { set: data.categoryIds.map((id) => ({ id })) }
          : undefined,
      },
      include: PRODUCT_INCLUDE,
    });
  }

  async softDelete(productId: number): Promise<void> {
    await this.db.product.update({ where: { id: productId }, data: { deletedAt: new Date() } });
  }

  async findCategoriesByIds(ids: number[]): Promise<Array<{ id: number }>> {
    return this.db.category.findMany({ where: { id: { in: ids } }, select: { id: true } });
  }

  async findSkuByCode(code: string): Promise<Sku | null> {
    return this.db.sku.findUnique({ where: { code } });
  }

  async createSku(data: CreateSkuData): Promise<Sku> {
    return this.db.sku.create({
      data: {
        productId: data.productId,
        code: data.code,
        price: data.price,
        attributes: data.attributes as Prisma.InputJsonValue,
        status: data.status,
      },
    });
  }

  private buildWhere(params: FindProductPageParams): Prisma.ProductWhereInput {
    const filters: Prisma.ProductWhereInput[] = [
      { vendorId: params.vendorId, deletedAt: null },
    ];

    if (params.status) {
      filters.push({ status: params.status });
    }

    if (params.search) {
      // MySQL `contains` maps to LIKE; the default connection collation is
      // case-insensitive, so no explicit `mode` is needed (and MySQL rejects it).
      filters.push({
        OR: [{ name: { contains: params.search } }, { description: { contains: params.search } }],
      });
    }

    if (params.cursor) {
      const createdAt = new Date(params.cursor.createdAt);
      filters.push({
        OR: [{ createdAt: { lt: createdAt } }, { createdAt, id: { lt: params.cursor.id } }],
      });
    }

    return { AND: filters };
  }
}
