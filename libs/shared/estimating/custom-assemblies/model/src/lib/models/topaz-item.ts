import { MeasureType } from "./measure-type";

export interface TopazItem {
  id: string;
  itemDescription: string;
  size: string;
  price: number;
  labor: number;
  priceUnit: number;
  laborUnit: number;
  measureType: MeasureType;
}

