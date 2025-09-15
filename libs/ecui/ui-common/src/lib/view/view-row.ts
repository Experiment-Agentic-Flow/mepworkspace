import { GroupRow as wjGroupRow } from '@mescius/wijmo.grid'
import { Row as wjRow } from '@mescius/wijmo.grid'
import { CellType } from '@mescius/wijmo.grid'
export { CellType as GridCellType} 

export class ViewGroupRow extends wjGroupRow {
    constructor(dataItem?: any) {
        super(dataItem);
        this.isReadOnly = false;

        // PM decided to use same height to cut down empty space; may reduce top/bottom padding later on
        // All row heights are 38px for now, and will be shorter in the future
        this.height = ViewRow.rowHeight;
        this.level = 0;
        this.isCollapsed = false;
    }

    // This will always be undefined, but having it here allows us deal will different types of rows more easily.
    // Oddly, even though a Combined Total Item "feels" like a ViewGroupRow, it is actually a ViewRow because
    // otherwise Wijmo will cause trouble for us.
    combinedLikeItems: ViewRow[];
        
    get isGroupRow(): boolean {
        return true;
    }

    get isCollapsableGroupRow(): boolean {
        return true;
    }
    
    parentRow: ViewGroupRow;
    groupFooterRow: ViewGroupEndRow; // the footer this is the end of matches

    toggleCollapsed(): void {
        this.isCollapsed = !this.isCollapsed;
        // this is an idea - hide the end assembly row when the assembly is collapsed
        if (this.groupFooterRow)
            this.groupFooterRow.visible = !this.isCollapsed;
    }
}

export class ViewGroupEndRow extends wjGroupRow {
    constructor(dataItem?: any) {
        super(dataItem);
        // PM decided to use same height to cut down empty space; may reduce top/bottom padding later on
        // All row heights are 38px for now, and will be shorter in the future
        this.height = ViewRow.rowHeight;
        this.level = 0;
    }

    // This will always be undefined, but having it here allows us deal will differnt types of rows more easily
    combinedLikeItems: ViewRow[];

    get isGroupRow(): boolean {
        return true;
    }

    get isCollapsableGroupRow(): boolean {
        return false;
    }

    groupHeaderRow: ViewGroupRow; // the header this is the end of matches
    parentRow: ViewGroupRow; // if nested, this is the parent end row

    toggleCollapsed(): void {
        if (this.groupHeaderRow) {
            this.groupHeaderRow.isCollapsed = !this.groupHeaderRow.isCollapsed;
        }
    }
}

export class ViewRow extends wjRow {
    static rowHeight = 30;

    private static _paddingRowData = {id: "paddingRowData"};
    private static _emptyBottomRowData = { id: "emptyBottomRowData" };
    // For Alternate
    deactivated?: boolean = false;
    
    // this holds the rows that have been hidden and replaced by a Combined Total Item row
    combinedLikeItems: ViewRow[];

    constructor(dataItem?: any) {
        super(dataItem);
        // When adding wjRow to grid, height must be known (38 px is based on observation). Otherwise, FlexGrid will render them in 2 passes:
        // One using a height smaller than 38 to quickly display row data, another using actual height of each row and hence the visual delay. 
        // Grid's autoSizeRows() doesn't help in that it isn't async and may take a while to complete.
        // All row heights are 38px for now, and will be shorter in the future
        this.height = ViewRow.rowHeight;
    }

    get isGroupRow(): boolean {
        return false;
    }

    parentRow: ViewRow;
   
    public static isPaddingRow(row: { dataItem: object }): boolean{
        return row != undefined && row.dataItem === ViewRow._paddingRowData;
    }

    public static isEmptyBottomRow(row: {dataItem: object}): boolean {
        return row != undefined && row.dataItem === ViewRow._emptyBottomRowData;
    }

    public static isDummyRow(row: {dataItem: object}): boolean {
        return row != undefined && (ViewRow.isPaddingRow(row) || ViewRow.isEmptyBottomRow(row));
    }

    public static isGroupRow(row: {dataItem: object}): boolean {
        return row instanceof ViewGroupRow || row instanceof ViewGroupEndRow
    }

    public static isNormalRow(row: {dataItem: object}): boolean {
        return row != undefined && !ViewRow.isDummyRow(row) && !ViewRow.isGroupRow(row);
    }

    public static isDataItemRow(row: {dataItem: object}): boolean {
        return row != undefined && !ViewRow.isDummyRow(row) && row.dataItem != undefined;
    }    

    public static createPaddingRow(): ViewRow{
        const row = new ViewRow();
        row.dataItem = ViewRow._paddingRowData;
        return row;
    }

    public static createEmptyBottomRow(): ViewRow{
        const row = new ViewRow();
        row.dataItem = ViewRow._emptyBottomRowData;
        return row;
    }
}