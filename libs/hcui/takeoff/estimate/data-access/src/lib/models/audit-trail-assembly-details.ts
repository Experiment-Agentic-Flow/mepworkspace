import { EstimateLineItem } from "@hcworkspace/takeoff/estimate/model";

export interface AuditTrailExpandedRowDetails {
  lineItemId: string;
  lineItems: EstimateLineItem[];
  rowUpdated: boolean;
}

export enum AuditTrailRowType {
  typical = 'typical',
  assembly = 'assembly',
}
