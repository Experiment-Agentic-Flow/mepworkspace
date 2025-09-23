import { ViewSortInfo } from './view-info'

export const enum ViewRecGroupType {
    None = 0,
    Heading = 1,
    HeadTotal = 2,
    TailTotal = 3,
    Separator = 4,
    GrandTotal = 5,
    CombinedTotal = 6, // maybe...
    ParentHeader = 7,
    ParentFooter = 8
};

export interface ViewRec  {
    id: string; // unique id of record
}

export interface ViewGroupRec extends ViewRec {
    level: number;
    groupType: ViewRecGroupType;
    sorts: ViewSortInfo[]; // can be used by the record to display group rows the way it wants
}

// Not really sure about this - the idea is that any type of record in the grid has a parent.
// This is helpful for locating a master list of fieldinfos approriate for the data in the grid
// For now, the parent of grid is: 
//      EstimateItem -> Estimate 
//      WbsItem -> WbsType 
//      WbsType -> Estimate
//      CostType -> Estimate
//
export interface ViewRecParent {
    id: string; // unique id of container
    name: string;

    getAllChildren(recTypeId?: string);
}

export type GroupRowFactory = (forTotalize: boolean, params: any, optTemplateRec?: ViewRec, viewRecGroupType?: ViewRecGroupType, viewRecGroupData?: object) => ViewGroupRec;

