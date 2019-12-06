import { PricedItem } from "./priced-item.model";
import { QuotedItem } from "./quoted-item.model";
import { PriceUpdateStatus } from "./price-update-status.enum";

export interface TakeoffSummary {
  id: string;
  pricedItems: PricedItem[];
}

export class TakeoffSummaryModel implements TakeoffSummary {
  id: string;
  pricedItems: PricedItem[];
}
