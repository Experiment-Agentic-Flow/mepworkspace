import { ViewInfo } from "./view-info";
import { ViewTable } from "./view-table"
import { FlexGridUpdatableWrapper } from './flexgrid-updatable-wrapper'

// avoid circular reference by providing just what we need from the real ViewState
interface ViewState {
    viewRecTypeId: string;
    getViewInfo: () => ViewInfo;
    viewTable: ViewTable;
    grid: FlexGridUpdatableWrapper;
}

export class ViewStateRows {
    constructor(private viewState: ViewState) {
    }

    get rowCount(): number {
        let count = 0;
        if (this.viewState.grid)
            count = this.viewState.grid.rowCount;
        
        return count;
    } 
}

