import { ViewRec, ViewGroupRec } from './ViewRec';
import { ViewRecManager, BatchChangeType } from './ViewRecManager';
import { DataType } from '../field/DataType'

export class DefaultViewRecManager implements ViewRecManager {
    public fieldValueGetter: (dataItem: object, fieldName: string) => any;
    public fieldValueSetter: (dataItem: object, fieldName: string, value: any) => any;
    public fieldValueCopier: (dataItemDst: object, dataItemSrc: object, fieldName: string) => any;
    public fieldValueFormatter: (dataItem: object, value: any, fieldName: string, dataType: DataType, format: string) => string;
    public fieldChangeCheckerRequiresRetotal: (dataItem: object, fieldName: string) => boolean;
    public fieldChangeCheckerAllowed: (dataItem: object, fieldName: string) => boolean;
    public recordTypeIdGetter: (dataItem: object) => string;
    public recordDeleteCheckerAllowed: (dataItem: object) => boolean;
    public orderOverride: (dataItem: object, fieldNme: string, value: any) => number;  
    public viewGroupRecFactory: (params: any, optTemplateRec?: ViewRec) => ViewGroupRec; 
    public batchChangeBegin: (type: BatchChangeType) => void;    
    public batchChangeEnd: (type: BatchChangeType) => void;     

    public viewGroupRecTotalsComplete: (record: object) => void;    
    public viewGroupRecFactoryParams: any;
    public totalingFieldNames: string[] = [];
    public descriptionOrNameFieldName: string; 
    public orderFieldName: string;
    
    private _viewRecs: ViewRec[];

    constructor(
        //public viewRecParent: ViewRecParent | undefined,
        public viewRecTypeId: string)
    {
        this._viewRecs = [];
    }

    fieldWasChanged(viewRec: ViewRec, fieldName: string, value: any, chanegMethod: string): boolean {
        // do nothing
        return false;
    }

    public getViewRecs(): ViewRec[] {
        return this._viewRecs ? this._viewRecs : [];
    }

    public setViewRecs(viewRecs: ViewRec[]) {
        this._viewRecs = viewRecs;
    }
  
    createBlankItem(recTypeId: string, pseudo: boolean): ViewRec | undefined {
        return undefined;
    }

    resolveToRecsAndField(viewRec: ViewRec, fieldName: string, recTypeIdTo: string): { viewRecs: ViewRec[], fieldName: string } {
        let viewRecs: ViewRec[] = [];

        //if (this.getRecTypeId(viewRec) == this.viewRecTypeId) {
            viewRecs.push(viewRec);
        //}

        return { viewRecs: viewRecs, fieldName: fieldName };
    }

    rowWasDeleted (viewRec: ViewRec, changeMethod: string): boolean {
        return true;
    }

}

