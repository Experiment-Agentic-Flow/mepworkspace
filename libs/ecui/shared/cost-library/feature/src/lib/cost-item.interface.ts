export interface CostItem {
  unitCost: number;
  costType: { id: string; code: string; name: string; order: number };
  //total: number;
}
