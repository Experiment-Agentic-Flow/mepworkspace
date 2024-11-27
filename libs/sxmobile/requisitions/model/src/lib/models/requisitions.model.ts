import { ProductItem } from "@hcworkspace/sxmobile/projects/model";

export interface CreateRequisitionRequest {
  projectId: string;
  requisitionName: string;
  items?: ProductItem[];
  needByDate?: string;
  comment?: string;
}
