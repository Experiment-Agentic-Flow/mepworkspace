export interface CanvasSettings {
  adderValue: number;
  crossHairEnabled: boolean;
  maxZoomLevel: number;
  outlineColor: string;
  polarModeEnabled: boolean;
  polarSettings?: PolarSettings;
  showOnCanvas: boolean;
  showOutline: boolean;
  showPointText: PointTexts;
  showSegmentLength: SegmentLengths;
  showVerticalLength: VerticalLengths;
  strokeWidth: number;
  unlinkedTakeoffOpacity: number;
  verticalLength: verticalLength;
}

export interface PolarSettings {
  polarCountEnabled: boolean;
  angleInterval: number;
}

export enum SegmentLengths {
  showAlways = 'Show always',
  showWhenSelected = 'Show when selected',
  showNever = 'Show never',
}

export enum VerticalLengths {
  showAlways = 'Show always',
  showWhenSelected = 'Show when selected',
  showNever = 'Show never',
}

export enum PointTexts {
  showAlways = 'Show always',
  showWhenSelected = 'Show when selected',
  showNever = 'Show never',
}

export enum verticalLength {
  adder = 'Adder',
  elevation = 'Elevation',
}
