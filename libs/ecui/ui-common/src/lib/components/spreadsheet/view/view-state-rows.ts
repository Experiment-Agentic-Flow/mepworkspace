import { ViewInfo } from "./view-info";
import { ViewTable } from "./view-table"
import { FlexGridUpdatableWrapper } from './flexgrid-updatable-wrapper'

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

    get rowCount(): number {
        let count = 0;
        if (this.viewState.grid)
            count = this.viewState.grid.rowCount;
        
        return count;
    } 

    // selectRows(focus: number, sel: number): void {
    //     this.viewState.setSelectionToRow(focus, sel);    
    // } 
    
    /* Uncomment if used
    get quickConditions(): ViewConditionInfo[] {
        return [];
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
    }*/
}

