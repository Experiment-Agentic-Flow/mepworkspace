import { CivicAddress } from "@hcworkspace/shared/user-interface/mep-civic-address";

export interface SummaryView {
  id: string;
  name: string;
  url: string;
  civicAddress: CivicAddress;
}
