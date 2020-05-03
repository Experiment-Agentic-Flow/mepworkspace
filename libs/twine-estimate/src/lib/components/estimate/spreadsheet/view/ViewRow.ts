import { GroupRow as wjGroupRow } from '@grapecity/wijmo.grid'
import { Row as wjRow } from '@grapecity/wijmo.grid'

export class ViewRow extends wjRow {
    get isGroupRow(): boolean {
        return false;
    }

    parentRow: ViewRow;

    private static _dummyRowData = {id: "dummyRowData"};
    private static _emptyBottomRowData = { id: "emptyBottomRowData" };
   
    public static isDummyRow(row: { dataItem: object }): boolean{
        return row.dataItem == ViewRow._dummyRowData;
    }

    public static isEmptyBottomRow(row: {dataItem: object}): boolean {
        return row.dataItem == ViewRow._emptyBottomRowData;
    }

    public static isRealRow(row: {dataItem: object}): boolean {
        return !ViewRow.isDummyRow(row) && !ViewRow.isEmptyBottomRow(row);
    }

    public static createDummyRow(): ViewRow{
        let row = new ViewRow();
        row.dataItem = ViewRow._dummyRowData;
        return row;
    }

    public static createEmptyBottomRow(): ViewRow{
        let row = new ViewRow();
        row.dataItem = ViewRow._emptyBottomRowData;
        return row;
    }
}

export class ViewGroupRow extends wjGroupRow {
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

