import { DistributorAddress } from './distributor-address.model';
import { DistributorStatus } from './distributor-status.model';

export interface Distributor {
  distributorId: string;
  name: string;
  address: DistributorAddress;
  status: DistributorStatus;
}
