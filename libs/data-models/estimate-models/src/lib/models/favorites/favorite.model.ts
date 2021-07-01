import { Catalog } from "../catalog";
import { DiscriminatorIndustry } from "../discriminator.model";
import { Region } from "../settings-models/company-settings.model";


export class FavoriteViewModel {
  id: string;
  seedId?: string;
  name: string;
  industry: DiscriminatorIndustry;
  region?: Region;
  isSeedData?: boolean;
  companyId?: string;
  sortOrder?: number;
  items?: FavoriteItemViewModel[];
}

export class FavoriteItemViewModel {
  id: string;
  sourceId: string;
  source: Catalog;
  sortOrder: number;
  description: string;
  manufacturer: string;
  catalogNumber: string;
  itemType: string;
  size: string;
}



