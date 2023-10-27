import { CrossReference } from './cross-reference-model';
import { OrderLineModel } from './order-line-model';
import { OriginalItem } from './original-item-model';
import { Pricing } from './pricing-model';
import { Product } from './product-model';
import { Supplier } from './supplier';
import { WorkBreakDown } from './work-breakdown-model';

export class BomLineResponse {
  id: string;
  catalog: string;
  bomId: string;
  lastUpdatedDate: Date;
  orderLines: OrderLineModel[];
  pricing: Pricing;
  product: Product;
  quantity: number;
  references: CrossReference[];
  supplier: Supplier;
  workBreakdown: WorkBreakDown;
  isAlternate: boolean;
  originalItem: OriginalItem;
}
