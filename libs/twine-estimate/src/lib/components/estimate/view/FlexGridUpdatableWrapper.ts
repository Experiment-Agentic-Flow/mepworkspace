import { UpdatableGrid } from './UpdatableGrid'
import { CellRangeEventArgs, Column, FlexGrid, Row } from '@grapecity/wijmo.grid'

// TODO: Happy copying from Old TWINE + UT
export class FlexGridUpdatableWrapper implements UpdatableGrid {

  private _columns: Array<Column>;

  constructor(
    private _flexGrid: FlexGrid
    //,private _selectionManager: GridSelectionManager
    //,private _userManager: SpreadsheetUserManager
    ) {

    //this._flexGrid.selectionChanged.addHandler(
    //  (grid: FlexGrid, args: CellRangeEventArgs) => this.handleSelfSelectionChanged(grid, args));
  }

  get grid() {
    return this._flexGrid;
  }

  /*get columns(): Array<Column> {
    return this._columns;
  }*/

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
}