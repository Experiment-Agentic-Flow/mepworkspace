import { Catalog, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';

export class RecommendedItemViewModel {
  id: string;
  itemId: string;
  catalog: Catalog;
  sortOrder: number;
  itemDescription: string;
  manufacturer: string;
  catalogNumber: string;
  itemType: string;
  sizeString: string;
  measureType: ItemMeasureType;
  estimateId: string;
  annotationGroupId: string;
  unitPrice: number;
  priceQuantity: number;
  labor: number;
  laborQuantity: number;
}
