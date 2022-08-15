import { OrderStatusEnum } from './order-status-enum';
import { OrderLineViewModel } from './order-line-view-model';

export interface SaveOrderRequest {
  id: string;
  isEmailToSupplier: boolean;
  requiredByDate: Date;
  shippingAddress: string;
  status: OrderStatusEnum;
  contactEmails: string[];
  internalNotes: string;
  bomOrderLines: OrderLineViewModel[];
}
