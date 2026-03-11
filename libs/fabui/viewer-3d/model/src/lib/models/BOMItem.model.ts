export interface BOMItem {
  // Basic Info (Quick Create)
  id: string;
  partNumber: string;
  name: string;
  category: string;
  quantity: number;
  length?: number;
  totalWeight?: number;
  status: string;
  size?: string;
  weight?: number;
}
