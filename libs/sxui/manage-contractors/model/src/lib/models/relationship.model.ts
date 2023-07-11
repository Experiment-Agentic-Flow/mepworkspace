import { ContractorSummary } from "./contractor-summary.model";
import { DistributorSummary } from "./distributor.-summary.model";

export class Relationship{
  id: string;
  distributor: DistributorSummary;
  contractor:  ContractorSummary;
  status: string;
  statusUtc:string;
  erpVendorCode: string;
}

export class RelationshipResponse{
  relationship: Relationship;
}
