import { Status } from './common/status.model';
import { OrderStatusEnum } from './enum/order-status-enum';
import { ProgressStatusEnum } from './enum/progress-status-enum';

export class OrderSummaryResponse {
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
  status: Status<OrderStatusEnum>;
  erpSyncStatus: Status<ProgressStatusEnum>;
}
