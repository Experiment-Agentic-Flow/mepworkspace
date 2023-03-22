import { OrderStatusEnum } from "./enum/order-status-enum";

export class OrderViewModel {
  accountNo: string;
  billingAddress: string;
  bomName: string;
  contactEmails: string[];
  hasSynced: boolean;
  id: string;
  internalNotes: string;
  isDigital: boolean;
  isEmailToSupplier: boolean;
  projectName: string;
  projectId: string;
  purchaseOrderNo: string;
  requiredByDate: Date;
  shippingAddress: string;
  status: OrderStatusEnum;
  supplierId: string;
  supplierName: string;
  syncDateTime: Date;
  totalOrderCost: number;
  totalOrderQuantity: number;
  erpJobCode: string;
  glCode: string;
  vendorCode: string;
}
