import {   CustomSizeData } from '../../item/models/picklist.model';

export interface CreateJobItemModel
{
    estimateId: string;
    picklistId: string;
    itemName: string;
    laborHours?: number;
    unitPrice?: number;
    size: string;
    shortDescription: string;
    fittingEntryId?: string;   
    manufacturerName?: string;  //used to pass the manufacturer for Luckins items (being created as custom items)
}

export class NewJobItemViewModel implements CreateJobItemModel {

  constructor() {
         this.estimateId = null;
         //this.picklistId = null;
         this.itemName = '';
         this.laborHours = null;
         this.unitPrice = null;
         this.size = null;
         this.shortDescription = null;
         this.itemType=false;

  }

  estimateId: string;
  picklistId: string;
  itemName: string;
  laborHours?: number;
  unitPrice?: number;
  size: string;
  sizeOne: string = null;
  sizeTwo: string = null;
  sizeThree: string = null;
  shortDescription: string;
  itemType: boolean;
  fittingEntryId?: string;
}

export class NewJobItemViewModelCopy implements CreateJobItemModel {

  constructor() {
         this.estimateId = null;
         //this.picklistId = null;
         this.itemName = '';
         this.laborHours = null;
         this.unitPrice = null;
         this.size = null;
         this.shortDescription = null;
         this.itemType=false;
      }

  estimateId: string;
  picklistId: string;
  itemName: string;
  laborHours?: number;
  unitPrice?: number;
  size: string;
  shortDescription: string;
  itemType: boolean;
  fittingEntryId?: string;
}


export class CustomSizeViewModel implements CustomSizeData {

  constructor() {
    this.laborHours = null;
    this.unitPrice = null;
    this.size = null;
 }

  laborHours?: number;
  unitPrice?: number;
  size: string;
  sizeOne: string = null;
  sizeTwo: string = null;
  sizeThree: string = null;
  itemId: string;
}

export class CustomSizeViewModelCopy implements CustomSizeData {

  constructor() {
    this.laborHours = null;
    this.unitPrice = null;
    this.size = null;
 }

  laborHours: number;
  unitPrice: number;
  size: string;
  itemId: string;
}
