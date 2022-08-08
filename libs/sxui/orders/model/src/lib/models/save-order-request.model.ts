import { OrderStatusEnum } from './order-status-enum';

export interface SaveOrderRequest {
  id: string;
  isEmailToSupplier: boolean;
  requiredByDate: Date;
  shippingAddress: string;
  status: OrderStatusEnum;
  contactEmails: string[];
  internalNotes: string;
}
