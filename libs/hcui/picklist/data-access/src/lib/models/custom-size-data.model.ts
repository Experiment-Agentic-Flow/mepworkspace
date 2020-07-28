export interface CustomSizeData {
  laborHours?: number;
  unitPrice?: number;
  itemId: string;
  size: string;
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
