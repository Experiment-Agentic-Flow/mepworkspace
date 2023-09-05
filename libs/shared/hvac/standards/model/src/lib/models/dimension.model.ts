import { Shape } from "./shape.enum";

export interface Dimension {
  id: string;
  longSideDimension: number;
  gaugeLabel: number;
  shape: Shape | string;
}
