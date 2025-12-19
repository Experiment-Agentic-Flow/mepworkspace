export type EstimateStatus =
  | 'Draft'
  | 'Pending'
  | 'Won'
  | 'Lost'
  | 'None'
  | 'InProgress'
  | 'ReadyForEstimating'
  | 'Completed'
  | 'Budget'
  | 'Cancelled'
  | 'OnHold';

export const DRAFT: EstimateStatus = 'Draft';
export const NONE: EstimateStatus = 'None';
