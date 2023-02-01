export interface CreateOrderLineViewModel {
  bomLineId: string;
  catalogNumber: string;
  componentId: string;
  description: string;
  currency: string;
  manufacturer: string;
  quantity: number;
  size: string;
  supplierId: string;
  supplierName: string;
  unitPrice: number;
  uomQuantity: number;
  isDigital: boolean;
  costCode: string;
}
