export interface CreateOrderLineViewModel {
  bomLineId: string;
  catalogNumber: string;
  componentId: string;
  componentName: string;
  currency: string;
  manufacturerName: string;
  quantity: number;
  size: string;
  supplierId: string;
  supplierName: string;
  unitPrice: number;
  uomQuantity: number;
  isDigital: boolean;
  costCode: string;
}
