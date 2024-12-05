export enum DrawingCompareContextType {
  None = 'None',
  Setup = 'Setup',
  AlignmentAuto = 'Alignment Auto',
  AlignmentManual = 'Alignment Manual',
  AlignmentRealign = 'Alignment Realign',
}

export type DrawingCompareContext =
  | {
      type: DrawingCompareContextType.None;
    }
  | {
      type: DrawingCompareContextType.Setup;
    }
  | {
      type: DrawingCompareContextType.AlignmentAuto;
    }
  | {
      type: DrawingCompareContextType.AlignmentManual;
    }
  | {
      type: DrawingCompareContextType.AlignmentRealign;
    };
