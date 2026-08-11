import { CalculationStatusState } from './bid-breakdown-states.model';

export interface BidBreakdown {
  id: string;
  parentId?: string | null;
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
  totalPerQty: number;
  materialPerQty: number;
  totalLaborPerQty: number;
  equipmentPerQty: number;
  generalExpensesPerQty: number;
  subContractorsPerQty: number;
  quotesPerQty: number;
  overheadPerQty: number;
  markupPerQty: number;
  adjustmentsPerQty: number;
  laborFactPerQty: number;
}

export interface BidBreakdownResponse {
  items: BidBreakdown[];
  currentState: CalculationStatusState;
}
