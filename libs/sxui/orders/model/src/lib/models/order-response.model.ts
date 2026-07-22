import { CivicAddress } from '@hcworkspace/shared/user-interface/mep-civic-address';
import { ErpSync } from './common/erp-sync.model';
import { Status } from './common/status.model';
import { OrderStatusEnum } from './enum/order-status-enum';
import { DeliveryMethodEnum } from './enum/delivery-method-enum';

export class OrderResponse {
  id: string;
  accountNumber: string;
  billing: CivicAddress;
  bomId: string;
  bomName: string;
  contactEmails: string[];
  internalNotes: string;
  isDigital: boolean;
  isEmailToSupplier: boolean;
  projectName: string;
  projectId: string;
  number: string;
  requiredByDate: Date;
  lastModified: Date;
  modifiedBy: string;
  delivery: CivicAddress;
  status: Status<OrderStatusEnum>;
  supplierId: string;
  supplierName: string;
  totalCost: number;
  totalQuantity: number;
  erpSync: ErpSync;
  phaseType: string;
  deliveryMethod: DeliveryMethodEnum;
}
