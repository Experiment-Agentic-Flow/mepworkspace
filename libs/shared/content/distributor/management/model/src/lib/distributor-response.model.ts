import { CivicAddress } from "@hcworkspace/shared/user-interface/mep-civic-address";

//This interface is used for a temporary solution, it will be removed after this task is completed: https://jira.trimble.tools/browse/CONHI-39518
export interface DistributorResponse {
  id: string;
  name: string;
  branchName: string;
  phone: string;
  address: CivicAddress;
}
