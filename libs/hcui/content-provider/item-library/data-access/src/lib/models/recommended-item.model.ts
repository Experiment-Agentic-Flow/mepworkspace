import { Catalog } from '@hcworkspace/data-models/estimate-models'

export class RecommendedItemViewModel {
  id: string;
  sourceId: string;
  source: Catalog;
  sortOrder: number;
  description: string;
  manufacturer: string;
  catalogNumber: string;
  itemType: string;
  size: string;
  estimateId: string;
}