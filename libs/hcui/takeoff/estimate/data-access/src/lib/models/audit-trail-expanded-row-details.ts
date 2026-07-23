import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';

export interface AuditTrailExpandedRowDetails {
  parentLineItemId: string;
  lineItems: EstimateLineItem[];
  rowUpdated: boolean;
  selectedWbsCategoryName: string;
}
