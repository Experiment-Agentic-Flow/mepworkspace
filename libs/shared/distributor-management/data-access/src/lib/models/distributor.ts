import { DistributorStatus } from "./distributor-status";

export interface Distributor {
  distributorId: string;
  distributorName: string;
  distributorAddress: string;
  statusChangeDate: string;
  status: DistributorStatus;
}
