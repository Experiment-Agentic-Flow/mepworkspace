import { MiscFabricGroupType } from "../fabric.group-type";

export type FabricSelectionRectangle = fabric.Rect & {
  groupType: MiscFabricGroupType.selectionRectangle;
  groupId: string;
  id: string;
  type: 'rect';
  drawingId: string;
};

export interface SelectionRectangle {
  rectCoords: {
    tl?: { x: number; y: number };
    tr?: { x: number; y: number };
    bl?: { x: number; y: number };
    br?: { x: number; y: number };
  };
  patternCoords?: {
    tl?: { x: number; y: number };
    tr?: { x: number; y: number };
    bl?: { x: number; y: number };
    br?: { x: number; y: number };
  };
  id: string;  
  drawingId: string;
  status: SelectionRectangleStatus;
  text?: string;
  scheduleId?: string;
}

export enum SelectionRectangleStatus {
  InProgress = 'In Progress',
  Success = 'Success',
  None = 'None',
  NoResultsFound = 'No Results Found'
}
