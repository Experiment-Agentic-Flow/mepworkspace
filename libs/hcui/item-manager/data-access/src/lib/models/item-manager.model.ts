export interface IItemManagerObject {
  id: string; //unique
  name: string;
  parentId: string; //Parent Folder Id, can be null
}

export interface BreadCrumb{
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
  isItemList: false
}

export interface PartViewModel { //equates to a file...can never be a parent/always a child
  id: string;
  name: string;
  material: string;
  itemType: string;
  jointType: string;
  size: string;
  manufacturer: string;
  costs: any[];
  //price: number;
  //netPrice: number;
  //multiplier: number;
  trimbleLabor: number;
  mcaaLabor: number;
  quantityType: string;
  context: string;
  catalog: string;
  estimateId: string;
  version: string;
}
