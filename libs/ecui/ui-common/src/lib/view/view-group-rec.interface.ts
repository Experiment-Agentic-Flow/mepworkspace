import { ViewSortInfo } from './view-sort-info';
import { ViewRec } from './view-rec.interface';

export const enum ViewRecGroupType {
  None = 0,
  Heading = 1,
  HeadTotal = 2,
  TailTotal = 3,
  Separator = 4,
  GrandTotal = 5,
  CombinedTotal = 6, // maybe...
  ParentHeader = 7,
  ParentFooter = 8,
}

export interface ViewGroupRec extends ViewRec {
  level: number;
  groupType: ViewRecGroupType;
  sorts: ViewSortInfo[]; // can be used by the record to display group rows the way it wants
}

export type GroupRowFactory = (
  forTotalize: boolean,
  params: any,
  optTemplateRec?: ViewRec,
  viewRecGroupType?: ViewRecGroupType,
  viewRecGroupData?: object
) => ViewGroupRec;
