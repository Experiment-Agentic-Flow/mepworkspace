import { manufacturer } from './../../../../../../teklamep/shared/data-access-msds/src/lib/services/msds.attributes';
import { DiscriminatorIndustry, QuantityIs } from "@hcworkspace/data-models/estimate-models";

export interface IItemManagerObject {
  id: string; //unique
  name: string;
  parentId: string; //Parent Folder Id, can be null
}

export interface BreadCrumb {
  name: string;
  path: string;
}

export enum Origin {
  ItemManager = "ItemManager",
  TakeoffList = "TakeoffList",
}

export enum Discriminator {
  US = 'US',
  UK = 'UK'
}

export enum FavoriteSource {
  Assemblies = 'Assemblies',
  Topaz = 'Topaz',
  Luckins = 'Luckins',
  MyContent = 'MyContent'
}


export class ItemManagerObject implements IItemManagerObject {
  id: string;
  name: string;
  parentId: string;
  sortOrder: number;
  isItemList: boolean; //a type of folder that distinguishes itself from a plain folder in that it will have a part list
  partList: PartViewModel[];
  parentFolders: ItemManagerObject[];
  childFolders: ItemManagerObject[];
  version: string;
  origin: Origin;
  discriminator: Discriminator;

  constructor(region) {
    this.origin = Origin.ItemManager;
    this.discriminator = region;
  }
}

export const initFolderInfo = {
  id: null,
  name: null,
  parentFolders: [],
  childFolders: [],
  isItemList: false,
  partList: []
};

export interface PartViewModel {
  id: string;
  parentId: string;
  description: string;
  price: number;
  pricePer: string;
  labor: number;
  sizes: [];
  sizeString: string;
  material: string;
  itemType: string;
  manufacturer: string;
  quantityIs: QuantityIs;
}

export class FavoriteViewModel {
  id: string;
  description: string;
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
