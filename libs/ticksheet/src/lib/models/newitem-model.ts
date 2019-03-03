import { CreateCustomItemModel, CreateJobItemModel } from "@hcworkspace/persist";

export class NewItemViewModel implements CreateCustomItemModel {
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
  