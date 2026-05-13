import { PatternSymbolCategory } from './pattern-symbol-category';
import { BoundingBox } from './bounding-box.model';

export interface CreateAISymbolsRequest {
  className: string;
  category: PatternSymbolCategory;
  drawingUrl: string;
  bBoxes: BoundingBox[];
}
