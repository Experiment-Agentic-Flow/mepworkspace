import { ViewConditionInfo, ViewInfo } from "./ViewInfo";
import { ColumnInfo } from "../field/ColumnInfo";
import { ViewTable } from "./ViewTable"
import { ViewRec  } from './ViewRec'
import { FlexGridUpdatableWrapper } from './FlexGridUpdatableWrapper'

// avoid circular reference by providing just what we need from the real ViewState
interface ViewState {
    viewRecTypeId: string;
    getViewInfo: () => ViewInfo;
    //applyUserChange: (recTypeId: string, viewRec: ViewRec, fieldName: string, editValue: any, method: string) => void;
    //fieldChangeAllowed: (viewRec: ViewRec, fieldName: string) => boolean;
    viewTable: ViewTable;
    grid: FlexGridUpdatableWrapper;
}


// some row utilities
export class ViewStateRows {
    constructor(private viewState: ViewState) {

    }
    
    get quickConditions(): ViewConditionInfo[] {
        return [];
    }

    get rowCount(): number {
        let count = 0;
        if (this.viewState.grid)
            count = this.viewState.grid.rowCount;
        
        return count;
    } 

    selectRows(focus: number, sel: number): void {
        this.viewState.grid.selectRows(focus, sel);    
    } 
    
    get viewInfo(): ViewInfo { return this.viewState.getViewInfo(); }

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

