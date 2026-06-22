export type CalculationStatusState =
  | 'Initial'
  | 'Waiting'
  | 'Completed'
  | 'PendingCalculation'
  | 'CompletedCalculation'
  | 'FailedCalculation'
  | 'NotFound';
export interface CalculationStatus {
  estimateId: string;
  currentState: CalculationStatusState;
}
