export type CalculationStatusState =
  | 'Initial'
  | 'Waiting'
  | 'PendingCalculation'
  | 'CompletedCalculation'
  | 'FailedCalculation'
  | 'NotFound';

export type LoadBidBreakdownState = 'Init' | 'Loading' | 'Calculating' | 'Success' | 'Error';
