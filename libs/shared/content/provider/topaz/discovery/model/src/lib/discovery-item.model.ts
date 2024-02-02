export class DiscoveryItem {
  catalogNumber: string;
  id: string;
  itemDescription: string;
  itemType: string;
  laborHours: number;
  laborQuantity: number;
  laborValues: {
    "trimble": number,
    "necaNormal": number,
    "necaDifficult": number,
    "necaVeryDifficult": number,
  }
  measureType: string;
  manufacturerName: string;
  priceQuantity: number;
  size: string;
  unitPrice: number;
  modelSources: string[];
}
