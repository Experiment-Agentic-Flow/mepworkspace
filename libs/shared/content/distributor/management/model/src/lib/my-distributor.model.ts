import { DistributorStatus } from './distributor-status.model';
import { Distributor } from './distributor.model';

export interface MyDistributor extends Distributor {
  statusDate: string;
}
