import { CrossReference } from "./cross-reference.model";
import { Pricing } from "./pricing.model";
import { WorkBreakDown } from "./work-break-down.model";

export class PurchaseOrderItem {
  componentName: string;
  productName: string;
  productType: string;
  manufacturerName: string;
  quantity: number;
  totalCost: number;
  pricing: Pricing;
  references: CrossReference[];
  workBreakDown: WorkBreakDown;
}
