export interface CanvasSettings {
  verticalLength: string;
  adderValue: number;
  showOnCanvas: boolean;
  polarSettings?: PolarSettings;
}

export interface PolarSettings {
  polarCountEnabled: boolean;
  angleInterval: number;
}
