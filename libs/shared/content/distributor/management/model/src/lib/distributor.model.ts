import { DistributorStatus } from "./distributor-status.model";

export interface Distributor {
  distributorId: string;
  distributorName: string;
  distributorAddress: string;
  industry: string;
  distance: string;
  statusChangeDate: string;
  status: DistributorStatus;
}
