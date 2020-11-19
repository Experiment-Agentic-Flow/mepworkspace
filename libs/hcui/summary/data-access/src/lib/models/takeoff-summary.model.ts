import { PricedItem } from "./priced-item.model";

export interface TakeoffSummary {
  id: string;
  pricedItems: PricedItem[];
  materialTotal: number;
  totalLaborHours: number;
}

export class TakeoffSummaryModel implements TakeoffSummary {
  id: string;
  pricedItems: PricedItem[];
  materialTotal: number;
  totalLaborHours: number;
}



