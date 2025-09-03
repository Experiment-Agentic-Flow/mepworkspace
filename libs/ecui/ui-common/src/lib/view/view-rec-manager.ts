import { ViewRec, ViewGroupRec, ViewRecGroupType } from './view-rec';
import { ViewRow } from "./view-row";
import { TrackableChange } from '@hcworkspace/ecui/utils-common';
import { ChangeType, ChangeMethod, DataType, ValueToText, UndoableChangeField, UndoableChangeAddRecord, UndoableChangeDeleteRecord } from '@hcworkspace/ecui/utils-common-model';
import { AddSubtractZero } from "./view-table";

export interface UpdateViewRecToService {
    updateViewRec: (typeId: string, entity: ViewRec, fieldNames: string[], changeMethod: ChangeMethod) => void;
}

export interface AddViewRecToService {
    addViewRec: (typeId: string, entity: ViewRec, addMethod: string) => void;
}

export class CssStyleOverride {
  private static cellStyleTextMap = { 
        backgroundColor: "background-color", 
        color: "color", 
        fontStyle: "font-style", 
        fontWeight: "font-weight", 
        textIndent: "text-indent", 
        textAlign: "text-align", 
        border: "border", 
        borderLeftWidth: "border-left-width"
     };

    // These are the only style props we are concerned with, add more if you need them - must be same property names as CSSStyleDeclaration
    // You *must* add an initial value in the static class initialValues() below
    backgroundColor: string
    color: string
    fontStyle: string;
    fontWeight: string;    
    textIndent: string;
    textAlign: string;
    borderLeftWidth: string;
    border: string;
    
    static initialValues(): CssStyleOverride {
        const values = new CssStyleOverride();
        
        values.backgroundColor = "";
        values.color = "";
        values.fontStyle = "";
        values.fontWeight = "";
        values.textIndent = "0px";
        values.border = "";
        values.borderLeftWidth = "";
        values.textAlign = "left";

        return values;        
    }

    static cssPropNameToStyleName(prop: string): string {
      let cssName = CssStyleOverride.cellStyleTextMap[prop];
      if ( ! cssName) {
        cssName = prop.replace(/([a-z])([A-Z])/g, "$1-$2").toLowerCase();
        CssStyleOverride.cellStyleTextMap[prop] = cssName;
      }
  
      return cssName;
    }
  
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
    viewGroupRecFactory: (forTotalize: boolean, params: any, optTemplateRec?: ViewRec, viewRecGroupData?: object, viewRecGroupType?: ViewRecGroupType) => ViewGroupRec;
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
    fieldValueFormatter: (dataItem: object, value: any, fieldName: string, dataType: DataType, format: string, valueToTextMap: ValueToText[]) => string;
    fieldValueStyler: (row: ViewRow, value: any, fieldName: string, dataType: DataType) => CssStyleOverride;
    fieldChangeCheckerRequiresRetotal: (dataItem: object, fieldName: string) => boolean;
    fieldChangeCheckerAllowed: (dataItem: object, fieldName: string, method: ChangeMethod) => boolean;
    recordTypeIdGetter: (dataItem: object) => string;
    recordDeleteCheckerAllowed: (dataItem: object, changeMethod: ChangeMethod) => boolean;
    orderOverride: (dataItem: object, fieldName: string, dataType: DataType, value: any) => number;
    batchChangeBegin: (type: ChangeType, method: ChangeMethod) => void;    
    batchChangeEnd: (type: ChangeType, method: ChangeMethod, completed?: (count: number) => void) => void;  
    viewGroupRecTotalsComplete: (record: object, row: ViewRow) => void;
    viewGroupRecAddSubtractZero: (toRecord: object, fromRecord: object, mode: AddSubtractZero) => void;
    viewRowCreate: (record: object, index: number, records: object[]) => ViewRow;
    getViewRecs(): ViewRec[];
    //setViewRecs(viewRecs: ViewRec[]);
}

export interface UndoableViewRecManager extends ViewRecManager {
  uiContext: { components: { component: object; data: any }[] };
  uiContextActiveComponent: { component: object; data: any };
  applyUiContext(uiContext: { components: { component: any; data: any }[] });
  doUndoRedoFieldChange: (uc: UndoableChangeField, isRedo: boolean, uiContext: object) => boolean;
  doUndoRedoAddChange: (uc: UndoableChangeAddRecord, isRedo: boolean, uiContext: object) => boolean;
  doUndoRedoDeleteChange: (uc: UndoableChangeDeleteRecord, isRedo: boolean, uiContext: object) => boolean;
}
