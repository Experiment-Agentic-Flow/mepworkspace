import { Pricing } from "./common/pricing.model";

export interface CreateOrderLineViewModel {
  bomLineId: string;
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
}
