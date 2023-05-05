import { Shape } from "./shape.enum";

export interface Dimension {
  dimensionId: string;
  dimension: string;
  gauge: string;
  shape: Shape | string;
  pressureClassId?: string;
}
