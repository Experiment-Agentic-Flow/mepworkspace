import { DistributorStatus } from './distributor-status.model';

export interface Distributor {
  distributorId: string;
  name: string;
  address1: string;
  address2: string;
  city: string;
  stateProvince: string;
  country: string;
  postalCode: string;
  industry: string;
  distance: string;
  statusDate: string;
  status: DistributorStatus;
}
