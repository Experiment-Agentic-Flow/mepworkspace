import { Distributor } from './distributor.model';

export interface MyDistributor extends Distributor {
  relationshipId: string;
  statusUtc: string;
}
