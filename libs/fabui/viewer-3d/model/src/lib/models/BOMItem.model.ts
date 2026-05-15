export interface BOMItem {
  id: string;
  partId: string;
  name: string;
  category: string;
  quantity: number;
  length?: number;
  totalWeight?: number;
  status: string;
  size?: string;
  weight?: number;
}
