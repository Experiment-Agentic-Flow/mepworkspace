import { ContractorSummary } from './contractor-summary.model';
import { DistributorSummary } from './distributor.-summary.model';

export class RelationshipResponse {
  id: string;
  distributor: DistributorSummary;
  contractor: ContractorSummary;
  status: string;
  statusUtc: string;
  details: [];
}

export class Relationship {
  relationship: RelationshipResponse;
  pricingEnabled: boolean;
  orderingEnabled: boolean;
  accountNumber: number;
  priceColumn: string;
  contractorPointOfContact: string;
}
