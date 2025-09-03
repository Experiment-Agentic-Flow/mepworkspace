import { ViewRec, ViewGroupRec } from './view-rec';
import { ViewRow } from './view-row';
import { ViewRecManager, CssStyleOverride } from './view-rec-manager';
import { AddSubtractZero } from './view-table';
import { FieldPath, TrackableChange } from '@hcworkspace/ecui/utils-common';
import { DataType, ChangeMethod, ChangeType, ValueToText} from '@hcworkspace/ecui/utils-common-model';

export class DefaultViewRecManager implements ViewRecManager {
    public fieldValueGetter: (dataItem: object, fieldName: string) => any = this.doGetValue;
    public fieldValueSetter: (dataItem: object, fieldName: string, value: any) => any;
    public fieldValueCopier: (dataItemDst: object, dataItemSrc: object, fieldName: string) => any;
    public fieldValueFormatter: (dataItem: object, value: any, fieldName: string, dataType: DataType, format: string, valueToTextMap: ValueToText[]) => string;
    public fieldValueStyler: (row: ViewRow, value: any, fieldName: string, dataType: DataType) => CssStyleOverride;
    public fieldChangeCheckerRequiresRetotal: (dataItem: object, fieldName: string) => boolean;
    public fieldChangeCheckerAllowed: (dataItem: object, fieldName: string) => boolean;
    public recordTypeIdGetter: (dataItem: object) => string;
    public recordDeleteCheckerAllowed: (dataItem: object, changeMethod: ChangeMethod) => boolean;
    public orderOverride: (dataItem: object, fieldName: string, value: any) => number;
    public viewGroupRecFactory: (forTotalize: boolean, params: any, optTemplateRec?: ViewRec) => ViewGroupRec;
    public batchChangeBegin: (type: ChangeType, method: ChangeMethod) => void = (type, method) => { this.doBatchChangeBegin(type, method) };
    public batchChangeEnd: (type: ChangeType, method: ChangeMethod) => void = (type, method) => { this.doBatchChangeEnd(type, method); };
    public viewGroupRecTotalsComplete: (dataItem: object, row: ViewRow) => void;
    public viewGroupRecAddSubtractZero: (toRecord: object, fromRecord: object, mode: AddSubtractZero) => void;    
    public viewRowCreate: (record: object, index: number, records: object[]) => ViewRow;

    public viewGroupRecFactoryParams: any;
    public totalingFieldNames: string[] = [];
    public totalsBarAdditionalFieldNames: string[] = [];
    public descriptionOrNameFieldName: string;
    public orderFieldName: string;

    public uiContext: { components: { component: object; data: any }[] };
    public uiContextActiveComponent: { component: object; data: any };
    public applyUiContext(uiContext: { components: { component: any; data: any }[] }) {
        
    }

    private _viewRecs: ViewRec[] = [];

    // For UT only
    private doBatchChangeBegin(type: ChangeType, method: ChangeMethod) {}
    private doBatchChangeEnd(type: ChangeType, method: ChangeMethod) {}
    private doGetValue(dataItem: object, fieldName: string) { 
        let value = undefined;
        if (dataItem && fieldName && fieldName.length)
            value = FieldPath.getValueFromPropertyPath(dataItem, fieldName);
        return value;
    }

    constructor(
        //public viewRecParent: ViewRecParent | undefined,
        public viewRecTypeId: string)
    {
    }

    fieldWasChanged(viewRec: ViewRec, fieldName: string, value: any, chanegMethod: ChangeMethod): boolean {
        // do nothing
        return false;
    }
    
    fieldWasChangedTrackableChange(viewRec: ViewRec, trackableChange: TrackableChange, uiContext: object): boolean {
      // do nothing
      return false;
    }
  
    public getViewRecs(): ViewRec[] {
        return this._viewRecs;
    }

     public setViewRecs(viewRecs: ViewRec[]) {
         this._viewRecs = viewRecs;
     }

    createBlankItem(recTypeId: string, pseudo: boolean): ViewRec | undefined {
        return undefined;
    }

    resolveToRecsAndField(viewRec: ViewRec, fieldName: string, recTypeIdTo: string): { viewRecs: ViewRec[], fieldName: string } {
        const viewRecs: ViewRec[] = [];

        //if (this.getRecTypeId(viewRec) == this.viewRecTypeId) {
            viewRecs.push(viewRec);
        //}

        return { viewRecs: viewRecs, fieldName: fieldName };
    }

    rowWasDeleted (viewRec: ViewRec, changeMethod: ChangeMethod): boolean {
        return true;
    }
}