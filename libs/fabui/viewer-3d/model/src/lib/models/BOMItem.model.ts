export interface BOMItem {
  id: string;
  partId: string; //!MW! TODO: Drop this eventually
  productName: string;
  domain: string;
  category: string;
  partType: string;
  quantity: number;
  length?: number;
  totalWeight?: number;
  status: string;
  size?: string;
  weight?: number;
}
