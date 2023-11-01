export interface CanvasStyle {
  baseFill: string;
  baseStroke: string;
  strokeWidth: number;
  baseVertexStroke: string;
  highlighterColor?: string;
  highlighterWidth?: number;
  linePattern: {
    name: string;
    strokeDashArray: number[];
  };
  styleId: string;
  circleStyle?: string;
  radius?: number;
  transparency?: number;
  pointText?: string;
  opacity?: number;
  symbolPointId?: string;
}
