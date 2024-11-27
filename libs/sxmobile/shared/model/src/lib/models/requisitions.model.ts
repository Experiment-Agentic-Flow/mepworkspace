import { ProductItem } from './product-item.model';

export interface CreateRequisitionRequest {
  projectId: string;
  requisitionName: string;
  items?: ProductItem[];
  needByDate?: string;
  comment?: string;
}
