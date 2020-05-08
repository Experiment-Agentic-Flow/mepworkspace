import { ViewConditionInfo, ViewInfo } from "./ViewInfo";
import { ColumnInfo } from "../field/ColumnInfo";
import { ViewTable } from "./ViewTable"
import { ViewRec  } from './ViewRec'

// avoid circular reference by providing just what we need from the real ViewState
interface ViewState {
    viewRecTypeId: string;
    getViewInfo: () => ViewInfo;
    //applyUserChange: (recTypeId: string, viewRec: ViewRec, fieldName: string, editValue: any, method: string) => void;
    //fieldChangeAllowed: (viewRec: ViewRec, fieldName: string) => boolean;
    viewTable: ViewTable;
}


// some row utilities
export class ViewStateRows {
    constructor(private viewState: ViewState) {

    }
    
    get quickConditions(): ViewConditionInfo[] {
        return [];
    }

    get viewInfo(): ViewInfo { return this.viewState.getViewInfo(); }

    // Why does it return ColumnInfo for rows???
    get rows(): ColumnInfo[] {
        return this.viewInfo ? this.viewInfo.columns : [];
    }

    // would this item be displayed on the view (based on the viewInfo Conditions?
    public itemMatchesView(viewRec: ViewRec, typeId: string): boolean {
        let matchesView = false;
        //let typeId = viewRec.getRecType();

        if (typeId === this.viewState.viewRecTypeId) {
            let conditions = this.viewInfo.conditions;
            if (this.quickConditions)
                conditions = conditions.concat(this.quickConditions);
            
            matchesView = this.viewState.viewTable.recordMatchesConditions(viewRec, conditions);
        }

        return matchesView;
    }

 
}

