import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';

export class DrawingCompareConfig {
  originalDrawing: Drawing;
  revisedDrawing: Drawing;
  realignMode: boolean;
}
