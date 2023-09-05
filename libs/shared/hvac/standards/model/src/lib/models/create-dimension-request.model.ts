import { Shape } from "./shape.enum";

export interface CreateDimensionRequest {
  longSideDimension: number;
  gaugeLabel: number;
  shape: Shape | string;
  pressureClassId: string;
}
