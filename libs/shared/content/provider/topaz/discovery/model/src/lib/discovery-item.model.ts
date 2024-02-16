export class DiscoveryItem {
  catalogNumber: string;
  id: string;
  itemDescription: string;
  itemType: string;
  installationType: string;
  laborHours: number;
  laborQuantity: number;
  laborValues: {}; // HON-25335 - Replace with Map<string, number>
  measureType: string;
  manufacturerName: string;
  priceQuantity: number;
  size: string;
  unitPrice: number;
  modelSources: string[];
}
