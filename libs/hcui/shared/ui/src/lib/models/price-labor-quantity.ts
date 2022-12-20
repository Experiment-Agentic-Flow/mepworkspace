import { Labor } from './labor';
import { Price } from './price';

export interface PriceLaborQuantity {
  price: Price;
  labor: Labor;
  quantity: number;
  priceUnit: number;
  laborUnit: number;
  priceLaborUnit?: number;
  priceLaborUnitDisplayValue?: string;
}
