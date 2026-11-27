import type { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import type { CreateReturnBody, ListReturnsQuery, ReturnReferenceParams, UpdateReturnStatusBody } from './return.schemas';
import type { ReturnService } from './return.service';

/** HTTP adapter for returns & refunds. */
export class ReturnController {
  constructor(private readonly service: ReturnService) {}

  create = asyncHandler(async (req: Request, res: Response) => {
    const request = await this.service.createRequest(req.body as CreateReturnBody);
    res.status(201).json(request);
  });

  list = asyncHandler(async (req: Request, res: Response) => {
    const query = req.query as unknown as ListReturnsQuery;
    const requests = await this.service.listByOrder(query.orderNumber);
    res.status(200).json({ data: requests });
  });

  get = asyncHandler(async (req: Request, res: Response) => {
    const { reference } = req.params as unknown as ReturnReferenceParams;
    const request = await this.service.getByReference(reference);
    res.status(200).json(request);
  });

  updateStatus = asyncHandler(async (req: Request, res: Response) => {
    const { reference } = req.params as unknown as ReturnReferenceParams;
    const request = await this.service.updateStatus(reference, req.body as UpdateReturnStatusBody);
    res.status(200).json(request);
  });
}
