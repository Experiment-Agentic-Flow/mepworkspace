import { OriginalItem } from '@hcworkspace/sxui/procurement-projects/model';
import { Pricing } from './common/pricing.model';

export interface CreateOrderLineViewModel {
  bomLineId: string;
  catalog: string;
  catalogNumber: string;
  componentId: string;
  componentName: string;
  manufacturerName: string;
  size: string;
  supplierId: string;
  supplierName: string;
  isDigital: boolean;
  costCode: string;
  requestPricing: Pricing;
  isAlternate: boolean;
  originalItem: OriginalItem;
}
