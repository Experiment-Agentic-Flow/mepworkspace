export class DiscoveryItem {
  catalogNumber: string;
  color: string;
  finish: string;
  id: string;
  itemDescription: string;
  itemType: string;
  installationType: string;
  laborHours: number;
  laborQuantity: number;
  laborValues: {}; // HON-25335 - Replace with Map<string, number>
  manufacturerName: string;
  material: string;
  measureType: string;
  modelSources: string[];
  priceQuantity: number;
  size: string;
  unitPrice: number;
}
