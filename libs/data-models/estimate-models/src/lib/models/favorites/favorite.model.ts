import { DiscriminatorIndustry } from "../discriminator.model";

export class FavoriteViewModel {
  id: string;
  name: string;
  industry: DiscriminatorIndustry;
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
  MyContent = 'MyContent',
  BuildingData = 'BuildingData'
}

