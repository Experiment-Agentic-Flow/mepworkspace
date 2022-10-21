import { OrderLineModel } from './order-line-model';
import { PriceOrigin } from './price-origin.enum';

export interface BomLineModel {
  id: string;
  bomId: string;
  componentId: string;
  catalog: string;
  manufacturerName: string;
  catalogNumber: string;
  description: string;
  productType: string;
  sourcePrice: number;
  priceOrigin: PriceOrigin;
  priceQuantity: number;
  requiredQuantity: number;
  lastUpdatedDate: Date;
  orders: OrderLineModel[];
}
