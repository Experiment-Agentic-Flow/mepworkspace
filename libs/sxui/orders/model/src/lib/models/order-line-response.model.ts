import { ResolutionEnum } from "./enum/resolution-enum";

export class OrderLineResponse {
  id: string;
  bomLineId: string;
  catalogNumber: string;
  componentId: string;
  componentName: string;
  currency: string;
  manufacturerName: string;
  orderId: string;
  quantity: number;
  size: string;
  totalCost: number;
  unitPrice: number;
  uomQuantity: number;
  costCode: string;
  supplierPrice = 0; //base on discussion with Patrick we decided to hard coded this property
  supplierQuantity = 0; //base on discussion with Patrick we decided to hard coded this property
  resolution?: ResolutionEnum;
  isDeleted: boolean;
}
