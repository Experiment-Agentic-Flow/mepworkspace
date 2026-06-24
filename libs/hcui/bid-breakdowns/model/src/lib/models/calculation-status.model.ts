export type CalculationStatusState =
  | 'Initial'
  | 'Waiting'
  | 'PendingCalculation'
  | 'CompletedCalculation'
  | 'FailedCalculation'
  | 'NotFound';

export type LoadBidBreakdownState = 'init' | 'loading' | 'calculating' | 'success' | 'error';
