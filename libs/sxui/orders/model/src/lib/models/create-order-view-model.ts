export interface CreateOrderViewModel {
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
  totalPrice: number;
  unitPrice: number;
  uom: number;
}
