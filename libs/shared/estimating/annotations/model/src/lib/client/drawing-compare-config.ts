import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { DrawingCompareMode } from './drawing-compare-mode';

export class DrawingCompareConfig {
  originalDrawing: Drawing;
  revisedDrawing: Drawing;
  realignMode: boolean;
  drawingCompareMode?: DrawingCompareMode;
}
