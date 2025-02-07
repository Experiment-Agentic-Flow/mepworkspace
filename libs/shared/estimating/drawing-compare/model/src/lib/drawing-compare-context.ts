export enum DrawingCompareContextType {
  None = 'None',
  AlignmentManualStep1 = 'Alignment Manual Step 1',
  AlignmentManualStep2 = 'Alignment Manual Step 2',
}

export type DrawingCompareContext =
  | {
      type: DrawingCompareContextType.None;
    }
  | {
      type: DrawingCompareContextType.AlignmentManualStep1;
    }
  | {
      type: DrawingCompareContextType.AlignmentManualStep2;
    };
