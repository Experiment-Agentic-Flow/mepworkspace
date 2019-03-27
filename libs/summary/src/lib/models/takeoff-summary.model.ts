import { PricedItem } from "./priced-item.model";
import { QuotedItem } from "./quoted-item.model";

export interface TakeoffSummary {
  id: string;
  pricedItems: PricedItem[];
  quotedItems: QuotedItem[];
}

export interface SummaryModel extends TakeoffSummary {

  selectedPricedItemIds: string[];
  
}
