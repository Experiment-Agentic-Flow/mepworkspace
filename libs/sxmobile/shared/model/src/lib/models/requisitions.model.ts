import { ProductItem } from './product-item.model';

export interface CreateRequisitionRequest {
  projectId: string;
  requisitionName: string;
  deliveryAddressId: string;
  items?: ProductItem[];
  needByDate?: string;
  comment?: string;
}
