import { PricedItem } from "./priced-item.model";

export interface TakeoffSummary {
  id: string;
  pricedItems: PricedItem[];
}

export class TakeoffSummaryModel implements TakeoffSummary {
  id: string;
  pricedItems: PricedItem[];
}
