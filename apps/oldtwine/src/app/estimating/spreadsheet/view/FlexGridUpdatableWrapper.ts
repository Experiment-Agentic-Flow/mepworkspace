
import { GridSelectionManager } from "../../../../common/grid/selection/GridSelectionManager"
import { UpdatableGrid } from './UpdatableGrid'
import { CellRangeEventArgs, Column, FlexGrid, Row } from 'wijmo/wijmo.grid'
import { EstimateItem } from "../data/EstimateItem"
import { SpreadsheetUserManager } from "../services/SpreadsheetHubProxy"
import { ViewRec } from "./ViewUtils";
import "../../../../common/wijmo/flexgrid/FlexGridExtensions";

export class FlexGridUpdatableWrapper implements UpdatableGrid {

    private _columns: Array<Column>;

    constructor(
        private _flexGrid: FlexGrid,
        private _selectionManager: GridSelectionManager,
        private _userManager: SpreadsheetUserManager) {

        this._flexGrid.selectionChanged.addHandler(
            (grid: FlexGrid, args: CellRangeEventArgs) => this.handleSelfSelectionChanged(grid, args));
    }

    get grid() {
        return this._flexGrid;
    }

    get columns(): Array<Column> {
        return this._columns;
    }

    invalidate(fullUpdate?: boolean): void {
        this._flexGrid.invalidate(fullUpdate);
    }

    reloadColumnFromGrid() {
        let columns = new Array<Column>();
        this._flexGrid.columns.forEach(c => columns.push(c));
        this._columns = columns;
    }

    updateColumns(columns: Array<Column>) {

        this._columns = columns;
    }

    updateRows(rows: Array<Row>) {

        if (rows) {
            this._flexGrid.rows.beginUpdate();
            this._flexGrid.rows.clear();
            rows.forEach((row) => { this._flexGrid.rows.push(row); });
            this._flexGrid.rows.endUpdate();
        }
    }

    updateFooterRow(row: Row) {

        if (row) {
            this._flexGrid.columnFooters.rows.beginUpdate();
            this._flexGrid.columnFooters.rows.clear();
            this._flexGrid.columnFooters.rows.push(row);
            this._flexGrid.columnFooters.rows.endUpdate();
        }
    }

    setFrozenColumns(count: number) {
        this._flexGrid.frozenColumns = count;
    }

    getFrozenColumns(): number {
        return this._flexGrid.frozenColumns;
    }

    isCurrentGridItem(recTypeId: string, id: number): boolean {

        const viewRecCurrent: ViewRec = this.currentItem;
        if (viewRecCurrent) {
            return viewRecCurrent.id === id && viewRecCurrent.getRecType() === recTypeId;
        }

        return false;
    }

    get currentItem(): ViewRec {
        return (this._flexGrid.selectedItems == null || this._flexGrid.selectedItems.length === 0)
            ? null
            : this._flexGrid.selectedItems[0];
    }

    set currentItem(value: ViewRec) {
        this._flexGrid.collectionView.currentItem = value;
    }

    get selectionManager(): GridSelectionManager {
        return this._selectionManager;
    }

    private handleSelfSelectionChanged(flexGrid: FlexGrid, e: CellRangeEventArgs) {

        if (!flexGrid.isRangeValid(e.range))
            return;

        // Find the item for the selected row/col.
        const itemAndField = flexGrid.getItemAndField<EstimateItem>(e.row, e.col);
        if (itemAndField) {
            // Update the current user's selection.
            this._userManager.updateSelfSelection({
                row: itemAndField.item.id.toString(),
                column: itemAndField.field
            });
        }
    }

    autoSizeColumnHeaders() {
        // Don't use flexGrid.autoSizeColumn(pos) since column will be quite wide; use below, or better yet, wider width (> 40px)
        this._flexGrid.autoSizeRow(0, true);
    }
}
