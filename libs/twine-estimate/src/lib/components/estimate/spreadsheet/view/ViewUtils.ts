import { CellRange, Column, FlexGrid, HeadersVisibility } from '@grapecity/wijmo.grid'
import { ViewRow } from './ViewRow'
import { ViewRec, ViewGroupRec, ViewRecParent, ViewRecGroupType } from './ViewRec';
import { ViewInfo, ViewSortInfo } from './ViewInfo'
import { ColumnInfo } from '../field/ColumnInfo'
import { FieldInfo, FieldValueGetter } from '../field/FieldInfo'
import { DataType } from '../field/DataType'

// View utility functions, just a place to hold some random bits for the moment

export class ViewUtils {

    // static getItemTextClass(groupType: ViewRecGroupType, level: number) {

    //     // Create .twine-itemTextLevel# css classes in spreadsheet.css to support required levels.
    //     if (groupType === ViewRecGroupType.HeadTotal || groupType === ViewRecGroupType.Heading || groupType === ViewRecGroupType.TailTotal) {
    //         return "twine-itemTextLevel" + level;
    //     }

    //     // No special class required.
    //     return "";
    // }

    
    // static setupGrid(flexGrid: FlexGrid) {
    //     if (flexGrid) {
    //         // Default column headers to 36px height.
    //         flexGrid.columnHeaders.rows.defaultSize = 36;
    //         // Default row headers to ? width.
    //         flexGrid.rowHeaders.columns.defaultSize = 50;

    //         flexGrid.showSelectedHeaders = HeadersVisibility.All;
    //     }
    // }

   
    // static loadFlexGridColumn(col: Column, infoFrom: ColumnInfo | FieldInfo) {
    //     const nameof = <T>(name: keyof T) => name;
    //     col.binding = infoFrom.fieldName;
    //     col.header = infoFrom.fieldDisplayName;

    //     // TODO: handle the notion of % width columns etc.
    //     // let width = parseFloat(infoFrom.width);
    //     // if (isNaN(width))
    //     //     col.width = infoFrom.width;
    //     // else {
    //     //     col.width = width;
    //     // }
        
    //     col.width = infoFrom.width;

    //     col.dataType = infoFrom.dataType;
    //     col.align = infoFrom.align;
    //     col.format = infoFrom.format;
    //     col.visible = true;
    //     if (infoFrom[nameof<ColumnInfo>("hidden")] === true)
    //         col.visible = false;
    //     if (infoFrom[nameof<ColumnInfo>("visible")] === false)
    //         col.visible = false;

    //     col.wordWrap = infoFrom.wordWrap;

    //     col.allowSorting = false;
    //     col.isReadOnly = infoFrom.readOnly || infoFrom.nonEditable;
    //     //if (infoFrom[nameof<ColumnInfo>("locked")] === true)
    //     //    col.isReadOnly = true;
    // }

    //  public static setProgress(caption: string) {
    //     //this._messageService.sendMessage({
    //     //    id: "",
    //     //    type: Controllers.Spreadsheet.StatusBarController.insertStatusEntry,
    //     //    isExternal: false,
    //     //    content: {
    //     //        index: 0,
    //     //        entry: { fieldName: "progressMeter", caption: "Progress", value: caption }
    //     //    }
    //     //});
    // }

    // public static clearProgress() {
    //     //this._messageService.sendMessage({
    //     //    id: "",
    //     //    type: Controllers.Spreadsheet.StatusBarController.removeStatusEntry,
    //     //    isExternal: false,
    //     //    content: {
    //     //        fieldName: "progressMeter"
    //     //    }
    //     //});
    // }

    //public static addToUniqueStringArray(value: string, stringArray: string[]): boolean {
    //    for (let ix = 0; ix < stringArray.length; ix++) {
    //        if (stringArray[ix] === value)
    //            return false;
    //    }

    //    stringArray.push(value);
    //    return true;
    //}


    // static getTickCount(): number {
    //     const now = new Date();
    //     const ticks = now.getTime();

    //     return ticks;
    // }
}

/*
export declare enum GridSelectionMode {
    None = 0,
    Cells = 1,
    Rows = 2,
    Columns = 3
}

// just brainstorming...
export class GridSelection {
    range: CellRange;
    mode: GridSelectionMode;
    nonContiguous: Array<CellRange>; // all members are treated as having the same mode

    constructor(rowIndex?: number, colIndex?: number, rowIndex2?: number, colIndex2?: number) {
        this.range = new CellRange(rowIndex, colIndex, rowIndex2, colIndex2)
        if (rowIndex == -1)
            this.mode = GridSelectionMode.Columns;
        else if (colIndex == -1)
            this.mode = GridSelectionMode.Rows;
        else 
            this.mode = GridSelectionMode.Cells;

        this.nonContiguous = [];
    }

    addRange(rowIndex?: number, colIndex?: number, rowIndex2?: number, colIndex2?: number) {
        let range = new CellRange(rowIndex, colIndex, rowIndex2, colIndex2);
        if (this.mode == GridSelectionMode.None)
            this.range = range;
        else {
            // TODO: validation that added data is of right mode
            // Also might want to do merging (so if user selects row 10, then selects row 12,
            // the selects row 11: convert those to a single range, clear nonContiguous)
            this.nonContiguous.push(range);
        }
    }

    clear() {
        this.range = new CellRange(0, 0, 0, 0);
        this.mode = GridSelectionMode.None;
        if (this.nonContiguous)
            this.nonContiguous.clear();
    }

    isRowSelected(rowIndex): boolean {
        if (this.mode != GridSelectionMode.Rows)
            return false;

        if (rowIndex >= this.range.row && rowIndex <= this.range.row2)
            return true;

        if (this.nonContiguous) {
            for (let range of this.nonContiguous) {
                if (rowIndex >= range.row && rowIndex <= range.row2)
                    return true;
            }
        }

        return false;
    }

    isColumnSelected(colIndex): boolean {
        if (this.mode != GridSelectionMode.Columns)
            return false;

        if (colIndex >= this.range.col && colIndex <= this.range.col2)
            return true;

        if (this.nonContiguous) {
            for (let range of this.nonContiguous) {
                if (colIndex >= range.col && colIndex <= range.col2)
                    return true;
            }
        }

        return false;
    }

    private _isCellInRange(rowIndex: number, colIndex: number, range: CellRange, mode: GridSelectionMode): boolean {
        if (mode == GridSelectionMode.None)
            return false;

        if (mode == GridSelectionMode.Columns && colIndex >= range.col && colIndex <= range.col2)
            return true;

        if (mode == GridSelectionMode.Rows && rowIndex >= range.row && rowIndex <= range.row2)
            return true;

        if (mode == GridSelectionMode.Cells && rowIndex >= this.range.row && rowIndex <= this.range.row2 && colIndex >= this.range.col && colIndex <= this.range.col2)
            return true;

        return false;
    }

    isSingleCellSelected(): boolean {
        if (this.mode != GridSelectionMode.Cells)
            return false;

        if (this.range.row != this.range.row2 || this.range.col != this.range.col2)
            return false;

        if (this.nonContiguous)
            return false;

        return true;
    }

    isSingleColumnSelected(): boolean {
        if (this.mode != GridSelectionMode.Columns)
            return false;

        if (this.range.col != this.range.col2)
            return false;

        if (this.nonContiguous)
            return false;

        return true;
    }

    isSingleRowSelected(): boolean {
        if (this.mode != GridSelectionMode.Rows)
            return false;

        if (this.range.row != this.range.row2)
            return false;

        if (this.nonContiguous)
            return false;

        return true;
    }

    isCellSelected(rowIndex, colIndex): boolean {
        if (this._isCellInRange(rowIndex, colIndex, this.range, this.mode))
            return true;

        if (this.nonContiguous) {
            for (let ix = 0; ix < this.nonContiguous.length; ++ix) {
                let range = this.nonContiguous[ix];
                if (this._isCellInRange(rowIndex, colIndex, range, this.mode))
                    return true;
            }
        }

        return false;
    }
}
*/
/*
export class RowRange {
    firstRowIndex: number;
    numberOfRows: number;

    constructor(firstRowIndex: number, numberOfRows: number) {
        this.firstRowIndex = firstRowIndex;
        this.numberOfRows = numberOfRows;
    }
}
*/

// export interface GridCell{
//     rowIndex: number;
//     colIndex: number;
// }

// export class BasicViewRec implements ViewRec {
//     id: string;
//     typeId: string;
//     parentId: string;
//     recTypeId: string;

//     constructor(parentId: string, recTypeId: string, id: string) {
//         this.parentId = parentId;
//         this.id = id == undefined ? "" : id;
//         this.recTypeId = recTypeId;
//         //this.groupType = ViewRecGroupType.None;
//     }
// }

// this is a just a sample for how to make a simple viewrec
/*
export class BasicViewRec implements ViewRec {
    id: string;
    typeId: string;
    parentId: string;

    order: number;
    //level: number;
    isDeleted: boolean;

    recTypeId: string;
    //groupType: ViewRecGroupType;
    //sorts: ViewSortInfo[];
    // just some simple sample fields 
    quantity: number;
    unitPrice: number;
    total: number;

    constructor(parentId: string, recTypeId: string, id: string = "") {
        this.parentId = parentId;
        this.id = id;
        this.recTypeId = recTypeId;
        //this.groupType = ViewRecGroupType.None;
    }

    //getRecType(): string {
    //    return this.recTypeId;
    //}

    //setRecType(recTypeId: string): void {
    //    this.recTypeId = recTypeId;
    //}

    thisTypeOfRecordHasOrderField(): boolean {
        return false;
    }

    displayUndefinedOrNullAs(fieldName: string, dataType: DataType, isNull: boolean): any {
        return isNull ? null : undefined; // don't do anything special
    }

    formatDataForDisplay(value: any, fieldName: string, dataType: DataType, format: string): string {
        let result = value.toString();
        return result;
    }

    copyFieldValue(recFrom: ViewRec, fieldName: string): any {
        this[fieldName] = recFrom[fieldName];
    }

    setFieldValue(fieldName: string, value: any): any {
        //return FieldUtils.setValueFromPropertyPath(this, fieldName, value);
        this[fieldName] = value;
        return value;
    }

    getFieldValue(fieldName: string): any {
        //return FieldUtils.getValueFromPropertyPath(this, fieldName);
        return this[fieldName];
    }

    fieldChangeRequiresRetotal(fieldName: string): boolean {
        return true; 
    }

    fieldChangeAllowed(fieldName: string): boolean {
        return true;
    }

    getCellBackgroundColorOverride(colorOrig: string | undefined, fieldName: string | undefined): string | undefined {
        return undefined;
    }

    getCellTextColorOverride(colorOrig: string, fieldName: string): string | undefined {
        return undefined;
    }

    compareFields(recTo: ViewRec, sortInfo: SortInfo[], numericTextAsNumber: boolean): number {
        const numberOfFields = sortInfo.length;

        if (recTo == undefined)
            return 1;

        for (let ix = 0; ix < numberOfFields; ix++) {
            const fieldName = sortInfo[ix].fieldName;
            const descending = sortInfo[ix].descending;
            const value1 = this.getFieldValue(fieldName);
            const value2 = recTo[fieldName];

            if (value1 === value2)
                continue;

            const typeofValue1 = typeof value1;
            const typeofValue2 = typeof value2;

            if (typeofValue1 === "undefined" && typeofValue2 === "undefined")
                continue;

            if (typeofValue1 === "undefined") {
                return descending ? 1 : -1;
            } else if (typeofValue2 === "undefined") {
                return descending ? -1 : 1;
            }

            if (typeofValue1 === "string" &&
                typeofValue2 === "string") {
                let cmp = value1.compareAlphaNumeric(value2);
                if (cmp !== 0) {
                    if (descending)
                        cmp = -cmp;

                    return cmp;
                }
            }

            if (value1 < value2) {
                return descending ? 1 : -1;
            }

            if (value1 > value2) {
                return descending ? -1 : 1;
            }
        }

        return 0;
    }


    // copy the "normal" unique fields from an entity to another object
    clone(fromRec: BasicViewRec): void {
        this.quantity = fromRec.quantity;
        this.unitPrice = fromRec.unitPrice;
        this.total = fromRec.total;
    }

    rowCreated(row: ViewRow): void {
    }

    getChildItems(): ViewRec[] {
        return [];
    }

    get hasChildItems(): boolean {
        return false;
    }

    userChangedField(fieldName: string, value: any): boolean {
        let oldValue = this[fieldName];

        this[fieldName] = value;

        switch (fieldName) {
            case "quantity":
                this.total = this.quantity * this.unitPrice;
                break;

            case "unitPrice":
                this.total = this.quantity * this.unitPrice;
                break;

            case "total":
                this.quantity = Object.defaultIfUndefined<number>(this.quantity, 1);

                this.unitPrice = this.total / this.quantity;
                break;
        }

        return oldValue !== value;
    }
}
    */


// export class BasicViewGroupRec extends BasicViewRec implements ViewGroupRec {
//     groupType: ViewRecGroupType;
//     level: number;
//     sorts: ViewSortInfo[];
// /*
//     totalsComplete(): void {
//         this.unitPrice = 0;
//         if (this.quantity)
//             this.unitPrice = this.total / this.quantity;
//     }

//     zeroOutTotals(): void {
//         this.total = 0;
//     }

//     addToTotals(fromRec: BasicViewRec, createProps: boolean): void {

//         // in case it is undefiend
//         this.total = Object.defaultIfUndefined<number>(this.total, 0);
//         let fromTotal = Object.defaultIfUndefined<number>(fromRec.total, 0);

//         this.total += fromTotal;
//     }

//     subtractFromTotals(fromRec: BasicViewRec, createProps: boolean): void {
//         // in case it is undefiend
//         this.total = Object.defaultIfUndefined<number>(this.total, 0);
//         let fromTotal = Object.defaultIfUndefined<number>(fromRec.total, 0);

//         this.total -= fromTotal;
//     }

//     copyTotals(fromRec: BasicViewRec, createProps: boolean): void {
//         this.total = fromRec.total;
//     }
//     */
// }

    // ========================================================
    //
    //  move this to a separate file
    //



