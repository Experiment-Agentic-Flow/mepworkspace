import { ViewColumnInfo, ViewInfo } from "./view-info";
import { ColumnInfo } from '@hcworkspace/ecui/utils-common-model';
import { FieldInfo } from '@hcworkspace/ecui/utils-common-model';

// avoid circular reference by providing just what we need from the real ViewState
interface ViewState {
    getViewInfo: () => ViewInfo;
    getSelectedColumnIndexes: () => number[];
    columnsChanged: (byUser: boolean) => void;
    setFrozenColumnCount: (count: number) => void;
    getFrozenColumnCount: () => number;
}


// this manages column state in response to user interactions.  So any commands that operate on columns should go through this to update the view info
export class ViewStateColumns {
    constructor(private viewState: ViewState) {}

    // ViewState always has viewInfo
    get viewInfo(): ViewInfo { return this.viewState.getViewInfo(); }
    get columns(): ColumnInfo[] { return this.viewInfo.columns; }

    // take a columnIindex, which could be -1 to means use current grid selection, and return array of column indexes.
    private getColumnIndexes(columnIndex: number): Array<number> {
        let selectedIndexes: number[] = [];

        if (columnIndex >= 0 && columnIndex < this.columns.length) {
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
            const vci = new ViewColumnInfo(fieldInfo.fieldName, fieldInfo.fieldDisplayName, fieldInfo.dataType); 
            Object.assign(vci, fieldInfo);

            this.viewInfo.insertColumn(vci, index);
            ++index;
        });

        this.viewState.columnsChanged(true);  
    }

    public removeColumn(columnIndex: number): number {
        const selectedIndexes = this.getColumnIndexes(columnIndex);
        return this.removeColumns(selectedIndexes);
    }

    public removeColumns(columnIndexes: number[]): number {
        const removeIndexes = new Array<number>();
        let newSelectedColumnIndex = -1;

        // create an array of indexes that are in the correct range
        columnIndexes.forEach((index) => {
            if (index >= 0 && index < this.columns.length)
                removeIndexes.push(index);
        });

        // sort in reverse order, so we can romove from end to beginning
        removeIndexes.sort((n1, n2) => n2 - n1);

        if (removeIndexes.length) {
            // move selection off of the column we are about to remove (put it one to the right)
            const lastRemovedIndex = removeIndexes[removeIndexes.length - 1];
            
            newSelectedColumnIndex = lastRemovedIndex < this.columns.length ? lastRemovedIndex + 1 : lastRemovedIndex;

            for (let ix = 0; ix < removeIndexes.length; ix++) {
                const columnIndex = removeIndexes[ix];
                this.columns.removeAtIndex(columnIndex);
            }

            this.viewState.columnsChanged(true);
        }
        
        return newSelectedColumnIndex;
    }

    // columnIndex of -1 means just use current grid selection
    public hideColumn(columnIndex: number): number {
        const selectedIndexes = this.getColumnIndexes(columnIndex);
        return this.hideColumns(selectedIndexes);
    }

    public hideColumns(columnIndexes: Array<number>): number {
        const hideIndexes = Array<number>();
        let newSelectedColumnIndex = -1;

        // create an array of indexes that are in the correct range
        columnIndexes.forEach((index) => { if (index >= 0 && index < this.columns.length) hideIndexes.push(index) });

        if (hideIndexes && hideIndexes.length) {
            // move selection off of the column we are about to hide (put it one to the right)
            const lastHiddenIndex = hideIndexes[hideIndexes.length - 1];
            newSelectedColumnIndex = lastHiddenIndex < this.columns.length ? lastHiddenIndex + 1 : lastHiddenIndex;
            hideIndexes.forEach(index => this.columns[index].hidden = true);
            
            this.viewState.columnsChanged(true);
        }

        return newSelectedColumnIndex;
    }
    /* TODO: Uncomment if needed
    public unhideColumnsInSelection(): number {
        const columnIndexes = this.getColumnIndexes(-1);
        const unhideIndexes = new Array<number>();

        columnIndexes.forEach(index => {
            if (index >= 0 && index < this.columns.length)
                unhideIndexes.push(index)
        });
        return this.unhideColumns(unhideIndexes);
    }*/

    // columnIndex of -1 means just use current grid selection
    public unhideColumnToTheRight(columnIndex: number): number {
        const unhideIndexes = new Array<number>();

        if (columnIndex >= 0 && columnIndex + 1 < this.columns.length)
            unhideIndexes.push(columnIndex + 1);

        return this.unhideColumns(unhideIndexes);
    }

    // columnIndex of -1 means just use current grid selection
    public unhideColumnToTheLeft(columnIndex: number): number {
        const unhideIndexes = new Array<number>();

        if (columnIndex > 0 && columnIndex - 1 < this.columns.length)
            unhideIndexes.push(columnIndex - 1);

        return this.unhideColumns(unhideIndexes);
    }

    public unhideColumns(columnIndexes: Array<number>): number {
        const validIndexes = Array<number>();
        let newSelectedColumnIndex = -1;

        columnIndexes.forEach((index) => {
            if (index >= 0 && index < this.columns.length)
                validIndexes.push(index);
        });

        if (validIndexes && validIndexes.length) {
            const lastShownIndex = validIndexes[validIndexes.length - 1];
            newSelectedColumnIndex = lastShownIndex;

            validIndexes.forEach(index => this.columns[index].hidden = false);
    
            this.viewState.columnsChanged(true);
        }

        return newSelectedColumnIndex;
    }

    reorderColumns(newColumnFieldNames: string[]) {
        const newColumns: ViewColumnInfo[] = [];
        const oldColumns = this.viewInfo.columns.slice(0);
        newColumnFieldNames.forEach((newColumnFieldName) => {
            const columnOld = oldColumns.find(c => c.fieldName === newColumnFieldName);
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

    resizedColumn(columnIndex: number, columnWidth: number) {
      if (this.columns && this.columns[columnIndex]) {
        this.columns[columnIndex].width = columnWidth;
        this.viewState.columnsChanged(true);
      }
    }

    public setFrozenColumnByFieldName(fieldName: string) {
        if (this.columns) {
            if (fieldName && ! this.columns.find(ci => ci.fieldName == fieldName))
                fieldName = "";
            
            if ( ! fieldName)
                this.viewState.setFrozenColumnCount(0);
            else {
                const ci = this.columns.find(ci => ci.fieldName == fieldName);
                const index = this.columns.indexOf(ci);
                this.viewState.setFrozenColumnCount(index+1);
            }

            if (fieldName != this.viewInfo.freezeColumnsFieldName) {
                this.viewInfo.freezeColumnsFieldName = fieldName;
                this.viewInfo.changedByUser = true;
            }
        }
    }

    public clearFrozenColumn(): void {
        this.viewState.setFrozenColumnCount(0);
    }

    public getFrozenColumnFieldName(): string {
        let index = this.viewState.getFrozenColumnCount();

        return index <= 0 ? "" : this.columns[index-1].fieldName;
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
        const columns = this.columns ?? [];
        let index = -1;

        if (typeof which === "number")
            index = which;
        else {
            const column = which as ColumnInfo;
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
        const columns = this.columns ?? [];
        let index = -1;

        if (typeof which === "number")
            index = which;
        else {
            const column = which as ColumnInfo;
            index = this.getColumnIndexFromFieldName(column.fieldName);
        }

        // to right
        index++;

        if (index < 0 || index >= columns.length)
            return false;

        return columns[index].hidden;
    }
}