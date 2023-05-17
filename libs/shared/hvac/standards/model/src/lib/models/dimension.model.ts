import { Shape } from "./shape.enum";

export interface Dimension {
  dimensionId: string;
  dimension: number;
  gauge: number;
  shape: Shape | string;
  pressureClassId?: string;
}
