import {   CustomSizeData } from '../../item/models/picklist.model';

export interface CreateJobItemModel
{
    estimateId: string;
    picklistId: string;
    itemName: string;
    laborHours: number;
    unitPrice: number;
    size: string;
    shortDescription: string;
}

export class NewJobItemViewModel implements CreateJobItemModel {

  constructor() {
         this.estimateId = null;
         //this.picklistId = null;
         this.itemName = '';
         this.laborHours = 0;
         this.unitPrice = 0;
         this.size = null;
         this.shortDescription = null;
         this.itemType=false;
 
      }

  estimateId: string;
  picklistId: string;
  itemName: string;
  laborHours: number;
  unitPrice: number;
  size: string;
  sizeOne: string = null;
  sizeTwo: string = null;
  sizeThree: string = null;
  shortDescription: string;
  itemType: boolean;
}

export class NewJobItemViewModelCopy implements CreateJobItemModel {

  constructor() {
         this.estimateId = null;
         //this.picklistId = null;
         this.itemName = '';
         this.laborHours = 0;
         this.unitPrice = 0;
         this.size = null;
         this.shortDescription = null;
         this.itemType=false;
      }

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

  constructor() {
    this.laborHours = 0;
    this.unitPrice = 0;
    this.size = null;
 }

  laborHours: number;
  unitPrice: number;
  size: string;
  sizeOne: string = null;
  sizeTwo: string = null;
  sizeThree: string = null;
  itemId: string;
}

export class CustomSizeViewModelCopy implements CustomSizeData {

  constructor() {
    this.laborHours = 0;
    this.unitPrice = 0;
    this.size = null;
 }

  laborHours: number;
  unitPrice: number;
  size: string;
  itemId: string;
}