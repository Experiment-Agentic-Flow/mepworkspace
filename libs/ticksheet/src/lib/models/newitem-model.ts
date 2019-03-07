import { CreateCustomItemModel, CreateJobItemModel, CustomSizeData } from "@hcworkspace/persist";

export class NewItemViewModel implements CreateCustomItemModel {

  constructor() {
    this.estimateId = null;
    this.picklistId = null;
    this.itemName = '';
    this.laborHours = 0;
    this.unitPrice = 0;
    this.size = null;
    this.shortDescription = null;
    this.estimateId = null;
    this.material = '';
    this.joint = '';
    this.product = '';
    this.manufacturer = '';
  }

  estimateId: string;
  picklistId: string;
  itemName: string;
  laborHours: number;
  unitPrice: number;
  size: string;
  shortDescription: string;
  material: string;
  joint: string;
  product: string;
  manufacturer: string;
  itemType: boolean
}

export class NewJobItemViewModel implements CreateJobItemModel {
  estimateId: string;
  picklistId: string;
  itemName: string;
  laborHours: number;
  unitPrice: number;
  size: string;
  shortDescription: string;
  itemType: boolean;
}


export class CustomSizeViewModel implements CustomSizeData {
  laborHours: number;
  unitPrice: number;
  size: string;
  itemId: string;
}