import type { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import type { ProductService } from './product.service';
import type {
  CreateProductBody,
  CreateSkuBody,
  ListProductsQuery,
  ProductParams,
  SearchProductsQuery,
  UpdateProductBody,
  VendorParams,
} from './product.schemas';

/**
 * HTTP adapter for the catalog use cases. Keeps handlers thin: parse the
 * (already validated) request, delegate to the service, shape the response.
 */
export class ProductController {
  constructor(private readonly service: ProductService) {}

  list = asyncHandler(async (req: Request, res: Response) => {
    const { vendorId } = req.params as unknown as VendorParams;
    const query = req.query as unknown as ListProductsQuery;
    const page = await this.service.listProducts(vendorId, query);
    res.status(200).json(page);
  });

  search = asyncHandler(async (req: Request, res: Response) => {
    const { vendorId } = req.params as unknown as VendorParams;
    const query = req.query as unknown as SearchProductsQuery;
    const page = await this.service.searchProducts(vendorId, query);
    res.status(200).json(page);
  });

  get = asyncHandler(async (req: Request, res: Response) => {
    const { vendorId, productId } = req.params as unknown as ProductParams;
    const product = await this.service.getProduct(vendorId, productId);
    res.status(200).json(product);
  });

  create = asyncHandler(async (req: Request, res: Response) => {
    const { vendorId } = req.params as unknown as VendorParams;
    const product = await this.service.createProduct(vendorId, req.body as CreateProductBody);
    res.status(201).json(product);
  });

  update = asyncHandler(async (req: Request, res: Response) => {
    const { vendorId, productId } = req.params as unknown as ProductParams;
    const product = await this.service.updateProduct(vendorId, productId, req.body as UpdateProductBody);
    res.status(200).json(product);
  });

  remove = asyncHandler(async (req: Request, res: Response) => {
    const { vendorId, productId } = req.params as unknown as ProductParams;
    await this.service.deleteProduct(vendorId, productId);
    res.status(204).send();
  });

  addSku = asyncHandler(async (req: Request, res: Response) => {
    const { vendorId, productId } = req.params as unknown as ProductParams;
    const sku = await this.service.addSku(vendorId, productId, req.body as CreateSkuBody);
    res.status(201).json(sku);
  });
}
