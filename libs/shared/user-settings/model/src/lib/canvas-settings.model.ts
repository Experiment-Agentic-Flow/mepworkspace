export interface CanvasSettings {
  verticalLength: string;
  adderValue: number;
  showOnCanvas: boolean;
  segmentLength: SegmentLengths;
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
