import { GridLocationFinder, GridOverlayElementLocationProvider, GridPanelType, OverlayBounds, GridColumn, GridRow } from "../GridOverlayUtilities"
import { CellIdentifier } from '../../../../common/grid/Cell'

/**
 * An implementation of GridLocationFinder that finds a location by using a provided
 * row and column finding function to locate a cell on the grid.
 */
export class CellLocationProvider implements GridOverlayElementLocationProvider {

    /**
     *
     * @param _rowFinder {(row:GridRow, cell: Cell) => boolean} - The function for finding the row that matches the cell.
     * @param _columnFinder {(column: GridColumn, cell: Cell) => boolean} - The function for finding the column that matches the cell.
     */
    constructor(
        private _rowFinder: (row: GridRow, cell: CellIdentifier) => boolean,
        private _columnFinder: (column: GridColumn, cell: CellIdentifier) => boolean) {
    }

    /**
     * The cell to locate over.
     */
    cell: CellIdentifier;

    // See GridLocationFinder definition.
    getElementLocation(locationFinder: GridLocationFinder): OverlayBounds | null {

        if (this.cell == null)
            return null;

        const rowIndex = locationFinder.getRowIndex(GridPanelType.Cells, row => this._rowFinder(row, this.cell));
        if (rowIndex == null)
            return null;

        const columnIndex = locationFinder.getColumnIndex(GridPanelType.Cells, column => this._columnFinder(column, this.cell));
        if (columnIndex == null)
            return null;

        return locationFinder.getCellBounds(GridPanelType.Cells, rowIndex, columnIndex)
    }
}
