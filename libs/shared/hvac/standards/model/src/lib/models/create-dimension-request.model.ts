import { Shape } from "./shape.enum";

export interface CreateDimensionRequest {
  dimension: number;
  gauge: number;
  shape: Shape | string;
  pressureClassId: string;
}
