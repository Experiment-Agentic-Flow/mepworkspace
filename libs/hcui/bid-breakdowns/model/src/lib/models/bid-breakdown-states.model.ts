export type CalculationStatusState =
  | 'Initial'
  | 'Waiting'
  | 'PendingCalculation'
  | 'CompletedCalculation'
  | 'FailedCalculation'
  | 'NotFound';

export type LoadBidBreakdownState = 'Init' | 'Loading' | 'Calculating' | 'Success' | 'Error';

export const BID_BREAKDOWN_HUB_EVENTS = {
  completed: 'BidBreakdownCalculationCompleted',
  failed: 'BidBreakdownCalculationFailed',
} as const;
