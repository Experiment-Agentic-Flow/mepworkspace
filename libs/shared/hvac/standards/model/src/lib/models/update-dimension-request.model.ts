import { Shape } from './shape.enum';

export interface UpdateDimensionRequest {
  longSideDimension: number;
  gaugeLabel: number;
  shape: Shape;
}
