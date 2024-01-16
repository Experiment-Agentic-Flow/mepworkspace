import { CivicAddress } from '@hcworkspace/shared/user-interface/mep-civic-address';
import { RelationshipStatus } from './relationship-status.model';

export interface Distributor {
  distributorId: string;
  name: string;
  address: CivicAddress;
  status: RelationshipStatus;
}
