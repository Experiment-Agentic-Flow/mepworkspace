import { ResolutionEnum } from "./enum/resolution-enum";

export class OrderLineViewModel {
  bomLineId: string;
  catalogNumber: string;
  componentId: string;
  description: string;
  currency: string;
  id: string;
  manufacturer: string;
  orderId: string;
  quantity: number;
  size: string;
  totalPrice: number;
  unitPrice: number;
  uom: number;
  isDeleted: boolean;
  costCode: string;
  supplierPrice: number;
  supplierQuantity: number;
  resolution?: ResolutionEnum;
}
