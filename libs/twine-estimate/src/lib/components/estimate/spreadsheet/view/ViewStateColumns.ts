import { ViewColumnInfo, ViewInfo } from "./ViewInfo";
import { ColumnInfo } from "../field/ColumnInfo";
import { FieldInfo } from "../field/FieldInfo";
//import { ViewRec } from "./ViewRec"
//import { ViewTable } from "./ViewTable"

// avoid circular reference by providing just what we need from the real ViewState
interface ViewState {
    getViewInfo: () => ViewInfo;
    //applyUserChange: (recTypeId: string, viewRec: ViewRec, fieldName: string, editValue: any, method: string) => void;
    //fieldChangeAllowed: (viewRec: ViewRec, fieldName: string) => boolean;
    getSelectedColumnIndexes: () => number[];
    columnsChanged: (byUser: boolean) => void;
    setFrozenColumn: (index: number) => void;
    getFrozenColumn: () => number;
    //updateColumns: (columns: ColumnInfo[]) => void;
    
    //viewTable: ViewTable;
}


// this manages column state in response to user interactions.  So any commands that operate on columns should go through this to update the view info
export class ViewStateColumns {
    constructor(private viewState: ViewState) {

    }

    get viewInfo(): ViewInfo { return this.viewState.getViewInfo(); }

    get columns(): ColumnInfo[] {
        return this.viewInfo ? this.viewInfo.columns : [];
    }

    // take a columnIindex, which could be -1 to means use current grid selection, and return array of column indexes.
    private getColumnIndexes(columnIndex: number): Array<number> {
        let selectedIndexes = new Array<number>();
        if (columnIndex == -1) {
            selectedIndexes = this.viewState.getSelectedColumnIndexes();
            // TODO: remove this once we have column selection working
            if (selectedIndexes.length === 0) {
                let cell = undefined;//OTM this._grid.selectionManager.activeCell;
                if (cell && cell.row === 0)
                    selectedIndexes.push(cell.column);
            }
        } else if (columnIndex >= 0 && columnIndex < this.columns.length) {
            let column = this.columns[columnIndex];
            selectedIndexes.push(columnIndex);
        }

        return selectedIndexes;
    }

    // TODO: Uncomment when ready to work
    // columnIndex of -1 means just use current grid selection
    /*public sortColumnAscending(columnIndex: number): void {
        // TODO
    }
    
    // columnIndex of -1 means just use current grid selection
    public sortColumnDescending(columnIndex: number): void {
        // TODO
    }

    // columnIndex of -1 means just use current grid selection
    public sortColumnToggle(columnIndex: number): void {
        // TODO
        // this is toggle style sort.  Sort ascending unless already sorting ascending, in which case sord descending
    }*/

    public insertedColumns(fieldInfos: FieldInfo[], insertedAtIndex: number) {
        let index = insertedAtIndex;

        fieldInfos.forEach(fieldInfo => {
            let vci = new ViewColumnInfo(fieldInfo.fieldName, fieldInfo.fieldDisplayName, fieldInfo.dataType); 
            Object.assign(vci, fieldInfo);

            this.viewInfo.insertColumn(vci, index);
            ++index;
        });

        this.viewState.columnsChanged(true);  
    }

    public removeColumn(columnIndex: number): number {
        let selectedIndexes = this.getColumnIndexes(columnIndex);
        return this.removeColumns(selectedIndexes);
    }

    public removeColumns(columnIndexes: Array<number>): number {
        let removeIndexes = new Array<number>();
        let newSelectedColumnIndex = -1;

        // create an array of indexes that are in the correct range
        columnIndexes.forEach((index) => {
            if (index >= 0 && index < this.columns.length)
                removeIndexes.push(index);
        });

        // sort in reverse order, so we can romove from end to beginning
        removeIndexes.sort((n1, n2) => n2 - n1);

        if (removeIndexes.length) {
            // move selection off of the column we are about to hide (put it one to the right)
            let lastRemovedIndex = removeIndexes[removeIndexes.length - 1];
            let frozenColumn = this.viewState.getFrozenColumn();

            newSelectedColumnIndex = lastRemovedIndex < this.columns.length ? lastRemovedIndex + 1 : lastRemovedIndex;

            for (let ix = 0; ix < removeIndexes.length; ix++) {
                let columnIndex = removeIndexes[ix];
                if (columnIndex < frozenColumn) {
                    --frozenColumn;

                    this.viewState.setFrozenColumn(frozenColumn);
                }

                this.columns.removeAtIndex(columnIndex);
            }

            this.viewState.columnsChanged(true);
        }

        return newSelectedColumnIndex;
    }

    // columnIndex of -1 means just use current grid selection
    public hideColumn(columnIndex: number): number {
        let selectedIndexes = this.getColumnIndexes(columnIndex);
        return this.hideColumns(selectedIndexes);
    }

    public hideColumns(columnIndexes: Array<number>): number {
        let hideIndexes = Array<number>();
        let newSelectedColumnIndex = -1;

        // create an array of indexes that are in the correct range
        columnIndexes.forEach((index) => { if (index >= 0 && index < this.columns.length) hideIndexes.push(index) });

        if (hideIndexes && hideIndexes.length) {
            // move selection off of the column we are about to hide (put it one to the right)
            let lastHiddenIndex = hideIndexes[hideIndexes.length - 1];
            newSelectedColumnIndex = lastHiddenIndex < this.columns.length ? lastHiddenIndex + 1 : lastHiddenIndex;
            hideIndexes.forEach(index => this.columns[index].hidden = true);
            
            this.viewState.columnsChanged(true);
        }

        return newSelectedColumnIndex;
    }

    public unhideColumnsInSelection(): number {
        let columnIndexes = this.getColumnIndexes(-1);
        let unhideIndexes = new Array<number>();

        columnIndexes.forEach(index => {
            if (index >= 0 && index < this.columns.length)
                unhideIndexes.push(index)
        });
        return this.unhideColumns(unhideIndexes);
    }

    // columnIndex of -1 means just use current grid selection
    public unhideColumnToTheRight(columnIndex: number): number {
        let unhideIndexes = new Array<number>();

        if (columnIndex >= 0 && columnIndex + 1 < this.columns.length)
            unhideIndexes.push(columnIndex + 1);

        return this.unhideColumns(unhideIndexes);
    }

    // columnIndex of -1 means just use current grid selection
    public unhideColumnToTheLeft(columnIndex: number): number {
        let unhideIndexes = new Array<number>();

        if (typeof columnIndex != "number")
            columnIndex = -1;

        if (columnIndex > 0 && columnIndex - 1 < this.columns.length)
            unhideIndexes.push(columnIndex - 1);

        return this.unhideColumns(unhideIndexes);
    }

    public unhideColumns(columnIndexes: Array<number>): number {
        let validIndexes = Array<number>();
        let newSelectedColumnIndex = -1;

        columnIndexes.forEach((index) => {
            if (index >= 0 && index < this.columns.length)
                validIndexes.push(index);
        });

        if (validIndexes && validIndexes.length) {
            let lastShownIndex = validIndexes[validIndexes.length - 1];
            newSelectedColumnIndex = lastShownIndex;

            validIndexes.forEach(index => this.columns[index].hidden = false);
    
            this.viewState.columnsChanged(true);
        }

        return newSelectedColumnIndex;
    }

/*
    public insertedColumns(columns: ColumnInfo[], index: number, right: boolean) {
        if (!right)
            columns = columns.reverse();

        // Add to _columns
        for (let i = 0; i < columns.length; i++) {
            const column = columns[i];
            this.columns.splice(index + i, 0, column);
        }

        this.viewState.columnsChanged(true);
    }
*/
   
    reorderColumns(columns: ColumnInfo[]) {
        let newColumns: ViewColumnInfo[] = [];
        let oldColumns = this.viewInfo.columns.slice(0);
        columns.forEach((columnNew) => {
            let columnOld = oldColumns.find(c => c.fieldName === columnNew.fieldName);
            if (columnOld) {
                newColumns.push(columnOld);
                oldColumns.remove(columnOld);
            }
        });

        if (this.viewInfo) {
            this.viewInfo.columns = newColumns;

            this.viewState.columnsChanged(true);
        }
    }

    resizeColumns(columns: ColumnInfo[]) {
        let changed = false;
        for (let ix = 0; ix < columns.length; ++ix) {
            let newWidth = columns[ix].width;
            if (this.viewInfo.columns[ix].width != newWidth) {
                this.viewInfo.columns[ix].width = newWidth;
                changed = true;
            }
        }

        if (changed) {
            this.viewState.columnsChanged(true);
        }
    }
  
    public setFrozenColumn(column: ColumnInfo) {
        const index = this.getColumnIndexFromFieldName(column.fieldName);

        if (index > 0)
            this.viewState.setFrozenColumn(index + 1);
    }

    public getColumnIndexFromFieldName(fieldName: string): number {
        let colIndex = -1;
        const columns = this.columns;

        for (let ix = 0; ix < columns.length; ++ix) {
            if (columns[ix].fieldName === fieldName) {
                colIndex = ix;
                break;
            }
        }

        return colIndex;
    }

    
    // trying to move complex logic out of the HTML and put some better error checking in 
    public columnToLeftIsHidden(which: number | ColumnInfo): boolean {
        let columns = this.columns || [];
        let index = -1;

        if (typeof which == "number")
            index = which;
        else {
            let column = which as ColumnInfo;
            index = this.getColumnIndexFromFieldName(column.fieldName);
        }

        // to left
        index--;

        if (index < 0 || index >= columns.length)
            return false;

        return columns[index].hidden;
    }

    // trying to move complex logic out of the HTML and put some better error checking in 
    public columnToRightIsHidden(which: number | ColumnInfo): boolean {
        let columns = this.columns || [];
        let index = -1;

        if (typeof which == "number")
            index = which;
        else {
            let column = which as ColumnInfo;
            index = this.getColumnIndexFromFieldName(column.fieldName);
        }

        // to right
        index++;

        if (index < 0 || index >= columns.length)
            return false;

        return columns[index].hidden;
    }
}