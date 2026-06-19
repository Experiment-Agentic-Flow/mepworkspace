export type CalculationStatusState =
  | 'Initial'
  | 'Waiting'  
  | 'PendingCalculation'
  | 'CompletedCalculation'
  | 'FailedCalculation'
  | 'NotFound';
export interface CalculationStatus {
  estimateId: string;
  currentState: CalculationStatusState;
}
