import { GroupRow as wjGroupRow } from '@grapecity/wijmo.grid'
import { Row as wjRow } from '@grapecity/wijmo.grid'

export class ViewRow extends wjRow {

    constructor(dataItem?: any) {
        super(dataItem);
        // When adding wjRow to grid, height must be known (38 px is based on observation). Otherwise, FlexGrid will render them in 2 passes:
        // One using a height smaller than 38 to quickly display row data, another using actual height of each row and hence the visual delay. 
        // Grid's autoSizeRows() doesn't help in that it isn't async and may take a while to complete.
        // All row heights are 38px for now, and will be shorter in the future
        this.height = 38;
    }

    get isGroupRow(): boolean {
        return false;
    }

    parentRow: ViewRow;

    private static _paddingRowData = {id: "paddingRowData"};
    private static _emptyBottomRowData = { id: "emptyBottomRowData" };
   
    public static isPaddingRow(row: { dataItem: object }): boolean{
        return row.dataItem == ViewRow._paddingRowData;
    }

    public static isEmptyBottomRow(row: {dataItem: object}): boolean {
        return row.dataItem == ViewRow._emptyBottomRowData;
    }

    public static isDummyRow(row: {dataItem: object}): boolean {
        return ViewRow.isPaddingRow(row) || ViewRow.isEmptyBottomRow(row);
    }

    public static createPaddingRow(): ViewRow{
        let row = new ViewRow();
        row.dataItem = ViewRow._paddingRowData;
        return row;
    }

    public static createEmptyBottomRow(): ViewRow{
        let row = new ViewRow();
        row.dataItem = ViewRow._emptyBottomRowData;
        return row;
    }
}

export class ViewGroupRow extends wjGroupRow {
    constructor(dataItem?: any) {
        super(dataItem);
        // PM decided to use same height to cut down empty space; may reduce top/bottom padding later on
        // All row heights are 38px for now, and will be shorter in the future
        this.height = 38;
    }

    get isGroupRow(): boolean {
        return true;
    }
    parentRow: ViewGroupRow;
    /*
    _setCollapsed(collapsed: boolean) {
        super._setCollapsed(collapsed);
        //this.refreshCollapseState();
    }
    */
    toggleCollapsed(): void {
        this.isCollapsed = !this.isCollapsed;
    }
    /*
    private refreshCollapseState() {

        // Toggle collapsed between states to force update.
        this.isCollapsed = !this.isCollapsed;
        this.isCollapsed = !this.isCollapsed;

        if (this.hasChildren) {
            const range = this.getCellRange();
            for (let i = range.row + 1; i <= range.row2; i++) {
                const childRow = <GroupRow>this.grid.rows[i];
                if (childRow != null)
                    childRow.refreshCollapseState();
                    
            }
        }
    }
    */
}

