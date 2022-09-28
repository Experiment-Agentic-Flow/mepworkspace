// import { Catalog } from "../catalog";
// import { ContentLanguage, DiscriminatorIndustry } from "../discriminator.model";
// import { Region } from "../settings-models/company-settings.model";
import { Catalog, ContentLanguage, DiscriminatorIndustry, Region } from '@hcworkspace/data-models/estimate-models'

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
  language: ContentLanguage;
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



