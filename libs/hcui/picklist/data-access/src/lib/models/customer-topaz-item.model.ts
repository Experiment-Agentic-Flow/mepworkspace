import { Industry } from "@hcworkspace/data-models/estimate-models";
import { FittingDetail } from "./fitting-detail.model";

export interface CreateCustomTopazItemModel {
  fittingEntryID: string;
  estimateId: string;
  picklistId: string;
  industry?: Industry;
  fittingDetail?: FittingDetail;
}
