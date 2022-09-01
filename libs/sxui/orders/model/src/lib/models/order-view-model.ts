import { OrderStatusEnum } from "./order-status-enum";

export class OrderViewModel {
  accountNo: string;
  billingAddress: string;
  bomName: string;
  contactEmails: string[];
  id: string;
  internalNotes: string;
  isEmailToSupplier: boolean;
  projectName: string;
  purchaseOrderNo: string;
  requiredByDate: Date;
  shippingAddress: string;
  status: OrderStatusEnum;
  supplierName: string;
  totalOrderCost: number;
  totalOrderQuantity: number;
  isDigital: boolean;
}
