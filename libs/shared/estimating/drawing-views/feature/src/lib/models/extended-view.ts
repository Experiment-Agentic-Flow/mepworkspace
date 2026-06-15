import { View } from '@hcworkspace/shared/estimating/drawing-views/model';

export interface ExtendedView extends View {
  drawingName: string;
  drawingNumber: string;
}
