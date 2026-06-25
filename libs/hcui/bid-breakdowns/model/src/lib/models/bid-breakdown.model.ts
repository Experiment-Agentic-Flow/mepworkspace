import { CalculationStatusState } from './bid-breakdown-states.model';

export interface BidBreakdown {
  id: string;
  description: string;
  materialCost: number;
  laborCost: number;
  laborHrs: number;
  totalLaborCost: number;
  totalLaborHrs: number;
  laborFactCost: number;
  laborFactHrs: number;
  indLaborCost: number;
  indLaborHrs: number;
  subContractorsCost: number;
  equipmentCost: number;
  generalExpensesCost: number;
  quotesCost: number;
  adjustmentsCost: number;
  overheadCost: number;
  markupCost: number;
  totalCost: number;
  quantity: number;
}

export interface BidBreakdownResponse {
  items: BidBreakdown[];
  currentState: CalculationStatusState;
}
