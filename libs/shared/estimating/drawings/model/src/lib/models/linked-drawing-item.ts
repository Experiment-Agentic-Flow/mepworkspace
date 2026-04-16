import { Drawing } from './drawing-model';

export interface LinkedDrawingItem {
  currentDrawing: Drawing;
  newDrawing: Drawing;
  drawingNamesTooltip: string;
  showUnlinkButton: boolean;
  isAutoLinked?: boolean;
}
