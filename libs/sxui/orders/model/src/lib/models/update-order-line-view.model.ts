import { ResolutionEnum } from './enum/resolution-enum';

export class UpdateOrderLineView {
  orderLineId: string;
  quantity: number;
  costCode: string;
  resolution: ResolutionEnum;
}
