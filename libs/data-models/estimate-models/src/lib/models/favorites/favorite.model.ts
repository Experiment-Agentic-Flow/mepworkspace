import { DiscriminatorIndustry, Region } from "@hcworkspace/data-models/estimate-models";

export class FavoriteViewModel {
  id: string;
  name: string;
  industry: DiscriminatorIndustry;
  region?: Region;
  isSeed?: boolean;
  companyId?: string;
  sortOrder?: number;
  items?: FavoriteItemViewModel[];
}

export class FavoriteItemViewModel {
  id: string;
  sourceId: string;
  favoriteSource: FavoriteSource;
  sortOrder: number;
  description: string;
  manufacturer: string;
  catalogNumber: string;
  itemType: string;
  size: string;
}

export enum FavoriteSource {
  Assemblies = 'Assemblies',
  Topaz = 'Topaz',
  Luckins = 'Luckins',
  MyContent = 'MyContent'
}

