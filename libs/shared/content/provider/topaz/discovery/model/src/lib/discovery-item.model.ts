export class DiscoveryItem {
  catalogNumber: string;
  id: string;
  itemDescription: string;
  itemType: string;
  laborHours: number;
  laborQuantity: number;
  laborValues: {}; // HON-123456 - Replace with Map<string, number>
  measureType: string;
  manufacturerName: string;
  priceQuantity: number;
  size: string;
  unitPrice: number;
  modelSources: string[];
}
