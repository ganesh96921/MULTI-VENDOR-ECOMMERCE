import { ConflictError, NotFoundError, ValidationError } from '../../errors/AppError';
import { decodeCursor, toPage, type Page } from '../../utils/pagination';
import { toProductDto, toSkuDto } from './product.mapper';
import type { ProductRepository } from './product.repository';
import type {
  CreateProductBody,
  CreateSkuBody,
  ListProductsQuery,
  SearchProductsQuery,
  UpdateProductBody,
} from './product.schemas';
import type { ProductDto, SkuDto } from './product.types';

/**
 * Builds a text-to-image prompt from the product's name and description so a
 * product photo can be generated automatically when the vendor does not
 * provide an image prompt of their own.
 */
export function buildProductImagePrompt(name: string, description?: string | null): string {
  const summary = (description ?? '').replace(/\s+/g, ' ').trim().slice(0, 160);
  const detail = summary ? `, ${summary}` : '';
  return `Professional e-commerce product photograph of ${name}${detail}, centered on a clean plain white background, studio lighting, sharp focus, high detail, no text, no watermark`.slice(
    0,
    512,
  );
}

/**
 * Business rules for the product catalog. Orchestrates the repository and
 * enforces vendor scoping, category integrity and SKU uniqueness.
 */
export class ProductService {
  constructor(private readonly repository: ProductRepository) {}

  async listProducts(vendorId: number, query: ListProductsQuery): Promise<Page<ProductDto>> {
    await this.assertVendorExists(vendorId);
    return this.fetchPage(vendorId, {
      limit: query.limit,
      cursor: query.cursor,
      status: query.status,
      search: query.search,
    });
  }

  async searchProducts(vendorId: number, query: SearchProductsQuery): Promise<Page<ProductDto>> {
    await this.assertVendorExists(vendorId);
    return this.fetchPage(vendorId, { limit: query.limit, cursor: query.cursor, search: query.q });
  }

  async getProduct(vendorId: number, productId: number): Promise<ProductDto> {
    const product = await this.repository.findById(vendorId, productId);
    if (!product) {
      throw new NotFoundError('Product');
    }
    return toProductDto(product);
  }

  async createProduct(vendorId: number, input: CreateProductBody): Promise<ProductDto> {
    await this.assertVendorExists(vendorId);
    await this.assertCategoriesExist(input.categoryIds);

    const product = await this.repository.create({
      vendorId,
      name: input.name,
      description: input.description ?? null,
      imagePrompt: input.imagePrompt ?? buildProductImagePrompt(input.name, input.description),
      status: input.status ?? 'DRAFT',
      categoryIds: input.categoryIds,
    });

    return toProductDto(product);
  }

  async updateProduct(vendorId: number, productId: number, input: UpdateProductBody): Promise<ProductDto> {
    await this.assertProductExists(vendorId, productId);
    await this.assertCategoriesExist(input.categoryIds);

    const product = await this.repository.update(productId, {
      name: input.name,
      description: input.description,
      imagePrompt: input.imagePrompt,
      status: input.status,
      categoryIds: input.categoryIds,
    });

    return toProductDto(product);
  }

  async deleteProduct(vendorId: number, productId: number): Promise<void> {
    await this.assertProductExists(vendorId, productId);
    await this.repository.softDelete(productId);
  }

  async addSku(vendorId: number, productId: number, input: CreateSkuBody): Promise<SkuDto> {
    await this.assertProductExists(vendorId, productId);

    const existing = await this.repository.findSkuByCode(input.code);
    if (existing) {
      throw new ConflictError(`SKU code "${input.code}" is already in use`);
    }

    const sku = await this.repository.createSku({
      productId,
      code: input.code,
      price: input.price,
      attributes: input.attributes ?? {},
      status: input.status ?? 'ACTIVE',
    });

    return toSkuDto(sku);
  }

  private async fetchPage(
    vendorId: number,
    options: {
      limit?: number;
      cursor?: string;
      status?: ListProductsQuery['status'];
      search?: string;
    },
  ): Promise<Page<ProductDto>> {
    const limit = options.limit ?? 20;
    const rows = await this.repository.findPage({
      vendorId,
      limit,
      status: options.status,
      search: options.search,
      cursor: options.cursor ? decodeCursor(options.cursor) : undefined,
    });

    const page = toPage(rows, limit);
    return { data: page.data.map(toProductDto), pagination: page.pagination };
  }

  private async assertVendorExists(vendorId: number): Promise<void> {
    const vendor = await this.repository.findVendorById(vendorId);
    if (!vendor) {
      throw new NotFoundError('Vendor');
    }
  }

  private async assertProductExists(vendorId: number, productId: number): Promise<void> {
    const product = await this.repository.findById(vendorId, productId);
    if (!product) {
      throw new NotFoundError('Product');
    }
  }

  private async assertCategoriesExist(categoryIds?: number[]): Promise<void> {
    if (!categoryIds || categoryIds.length === 0) {
      return;
    }
    const uniqueIds = [...new Set(categoryIds)];
    const found = await this.repository.findCategoriesByIds(uniqueIds);
    if (found.length !== uniqueIds.length) {
      throw new ValidationError('One or more category IDs do not exist');
    }
  }
}
