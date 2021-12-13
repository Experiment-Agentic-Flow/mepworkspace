export interface CanvasSettings {
  verticalLength: string;
  adderValue: number;
  showOnCanvas: boolean;
  showSegmentLength: SegmentLengths;
  polarSettings?: PolarSettings;
}

export interface PolarSettings {
  polarCountEnabled: boolean;
  angleInterval: number;
}

export enum SegmentLengths  {
  showWhenSelected = 'Show when selected',
  showNever = 'Show never',
}
