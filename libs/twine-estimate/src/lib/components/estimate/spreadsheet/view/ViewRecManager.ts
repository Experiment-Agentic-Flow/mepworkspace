import { ViewRec, ViewGroupRec, ViewRecParent } from './ViewRec';
import { ViewRow } from "./ViewRow";
import { DataType } from '../field/DataType'


export enum BatchChangeType {
    Update = 1,
    Add = 2,
    Delete = 3
}

export interface UpdateViewRecToService {
    updateViewRec: (typeId: string, entity: ViewRec, fieldNames: string[], changeMethod: string) => void;
}

export interface AddViewRecToService {
    addViewRec: (typeId: string, entity: ViewRec, addMethod: string) => void;
}

// The viewState is given a ViewRecManager to off load certain actions to the owner of the viewRecs
export interface ViewRecManager {
    viewRecTypeId: string;
    //viewRecParent: ViewRecParent | undefined;
    totalingFieldNames: string[];
    orderFieldName: string;
    descriptionOrNameFieldName: string;
    getViewRecs(): ViewRec[];
    viewGroupRecFactoryParams: any;
    viewGroupRecFactory: (params: any, optTemplateRec?: ViewRec) => ViewGroupRec;
    //refreshRows: (viewRecTypeId: string) => Promise<Array<ViewRow>>;
    fieldWasChanged: (viewRec: ViewRec, fieldName: string, value: any, changeMethod: string) => boolean;
    rowWasDeleted: (viewRec: ViewRec, changeMethod: string) => boolean;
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
    fieldChangeCheckerAllowed: (dataItem: object, fieldName: string) => boolean;
    recordTypeIdGetter: (dataItem: object) => string;
    recordDeleteCheckerAllowed: (dataItem: object) => boolean;
    orderOverride: (dataItem: object, fieldNme: string, value: any) => number;
    batchChangeBegin: (type: BatchChangeType) => void;    
    batchChangeEnd: (type: BatchChangeType) => void;  
    getViewRecs(): ViewRec[];
    viewGroupRecTotalsComplete: (record: object) => void;
}



