import { Injectable, EventEmitter } from '@angular/core';
import { ViewRec, ViewGroupRec, ViewRecParent, ViewRecGroupType } from './view-rec';
import { ViewRow } from "./view-row";
import { ChangeType, ChangeMethod, DataType, TrackableChange } from '@hcworkspace/ecui/utils-common';

// export enum ChangeType {
//     Unknown = 0,
//     Update = 1,
//     Add = 2,
//     Delete = 3
// }

export interface UpdateViewRecToService {
    updateViewRec: (typeId: string, entity: ViewRec, fieldNames: string[], changeMethod: ChangeMethod) => void;
}

export interface AddViewRecToService {
    addViewRec: (typeId: string, entity: ViewRec, addMethod: string) => void;
}

// The viewState is given a ViewRecManager to off load certain actions to the owner of the viewRecs
export interface ViewRecManager {
    viewRecTypeId: string;
    //viewRecParent: ViewRecParent | undefined;
    totalingFieldNames: string[];
    totalsBarAdditionalFieldNames: string[];
    orderFieldName: string;
    descriptionOrNameFieldName: string;
    viewGroupRecFactoryParams: any;
    viewGroupRecFactory: (forTotalize: boolean, params: any, optTemplateRec?: ViewRec, viewRecGroupType?: ViewRecGroupType) => ViewGroupRec;
    //refreshRows: (viewRecTypeId: string) => Promise<Array<ViewRow>>;
    fieldWasChanged: (viewRec: ViewRec, fieldName: string, value: any, changeMethod: ChangeMethod) => boolean;
    fieldWasChangedTrackableChange: (viewRec: ViewRec, trackableChange: TrackableChange, uiContext?: object) => boolean;
    rowWasDeleted: (viewRec: ViewRec, changeMethod: ChangeMethod) => boolean;
    createBlankItem: (recTypeId: string, pseudo: boolean) => ViewRec | undefined;
    
    // given a type and id and field name, and the type that the view is displaying, return
    // a list of records that are effected in the viewTable along with their field name in the viewTable.
    // this is (or was) in particular use for costTypes
    resolveToRecsAndField: (viewRec: ViewRec, fieldName: string, recTypeIdTo: string) => { viewRecs: ViewRec[], fieldName: string };

    // set any of these values to override default behavior
    fieldValueGetter: (dataItem: object, fieldName: string) => any;
    fieldValueSetter: (dataItem: object, fieldName: string, value: any) => any;
    fieldValueCopier: (dataItemDst: object, dataItemSrc: object, fieldName: string) => any;
    fieldValueFormatter: (dataItem: object, value: any, fieldName: string, dataType: DataType, format: string) => string;
    fieldChangeCheckerRequiresRetotal: (dataItem: object, fieldName: string) => boolean;
    fieldChangeCheckerAllowed: (dataItem: object, fieldName: string, method: ChangeMethod) => boolean;
    recordTypeIdGetter: (dataItem: object) => string;
    recordDeleteCheckerAllowed: (dataItem: object, changeMethod: ChangeMethod) => boolean;
    orderOverride: (dataItem: object, fieldNme: string, dataType: DataType, value: any) => number;
    batchChangeBegin: (type: ChangeType, method: ChangeMethod) => void;    
    batchChangeEnd: (type: ChangeType, completed?: (count: number) => void) => void;  
    viewGroupRecTotalsComplete: (record: object) => void;
    viewRowCreate: (record: object, index: number, records: object[]) => ViewRow;
    getViewRecs(): ViewRec[];
    //setViewRecs(viewRecs: ViewRec[]);
}

@Injectable({ providedIn: "root" })
export class EstimateItemNotifier {
  itemsUpdated = new EventEmitter<ChangeType>();
}