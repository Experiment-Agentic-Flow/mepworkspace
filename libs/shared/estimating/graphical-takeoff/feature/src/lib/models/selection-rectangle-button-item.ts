import { SelectionRectangle } from '@hcworkspace/shared/estimating/graphical-takeoff/model';

export interface SelectionRectangleButtonItem {
  selectionRectangle: SelectionRectangle;
  aiScheduleSuccess: boolean;
  noResultsFound: boolean;
  aiScheduleTitle: string;
  drawingPngPath: string;
  id: string;
  itemId?: string;
}