import { SummaryView } from "./summary-view.model";

export interface RelationshipResponse {
  id: string;
  distributor: SummaryView;
  contractor: SummaryView;
  status: string;
  statusUtc: string;
  erpVendorCode: string;
}
