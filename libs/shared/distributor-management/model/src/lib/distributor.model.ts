import { DistributorStatus } from "./distributor-status.model";

export interface Distributor {
  distributorId: string;
  distributorName: string;
  distributorAddress: string;
  statusChangeDate: string;
  status: DistributorStatus;
}
