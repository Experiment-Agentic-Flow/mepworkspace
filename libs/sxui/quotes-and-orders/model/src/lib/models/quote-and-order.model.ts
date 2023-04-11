import { ContractorDetails } from "./contractor-details.model";
export class QuoteAndOrder {
  requestId: string;
  requestType: string;
  distributorBranch: string;
  contractor: string;
  needByDate: string;
  shipTo: string;
  lineCount: string;
  totalCost: string;
  submittedOn: string;
  submittedBy: string;
  status: string;
  statusDate!: string;
  contractorEmail!: string;
  priceColumnCode!: string;
  contractorDetails?: ContractorDetails;

}