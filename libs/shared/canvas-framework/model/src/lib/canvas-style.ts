export interface CanvasStyle {
  fill: string;
  stroke: string;
  strokeWidth: number;
  vertexStroke: string;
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
