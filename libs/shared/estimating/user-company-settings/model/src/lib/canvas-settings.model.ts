export interface CanvasSettings {
  verticalLength: verticalLength;
  adderValue: number;
  showOnCanvas: boolean;
  showSegmentLength: SegmentLengths;
  showVerticalLength: VerticalLengths;
  showPointText: PointTexts;
  polarSettings?: PolarSettings;
  showOutline: boolean;
  outlineColor: string;
  strokeWidth: number;
  maxZoomLevel: number;
  crossHairEnabled: boolean;
  polarModeEnabled: boolean;
}

export interface PolarSettings {
  polarCountEnabled: boolean;
  angleInterval: number;
}

export enum SegmentLengths {
  showWhenSelected = 'Show when selected',
  showNever = 'Show never',
}

export enum VerticalLengths {
  showAlways = 'Show always',
  showWhenSelected = 'Show when selected',
}

export enum PointTexts {
  showAlways = 'Show always',
  showNever = 'Show never',
}

export enum verticalLength {
  adder = 'Adder',
  elevation = 'Elevation',
}
