import { OrderStatusEnum } from './enum/order-status-enum';

export class OrderSummary {
  id: string;
  number: string;
  supplier: string;
  projectId: string;
  projectName: string;
  bomId: string;
  bomName: string;
  requiredByDate: Date;
  lastModifiedDate: Date;
  totalCost: number;
  totalQuantity: number;
  status: OrderStatusEnum;
}
