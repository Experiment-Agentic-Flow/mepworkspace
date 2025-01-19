import { FlexGrid, CellRange as WjCellRange } from '@mescius/wijmo.grid';

// tslint:disable:member-ordering
// tslint:disable: no-use-before-declare
export class ViewSelection {
  constructor(rowIndex?: number, columnIndex?: number) {
    this.ranges = [];

    if (rowIndex !== undefined && columnIndex !== undefined)
      this.ranges.push(SelectionCellRange.createCellSelection(rowIndex, columnIndex, rowIndex, columnIndex));
  }

  public ranges: SelectionCellRange[];

  static clone(selection: ViewSelection): ViewSelection {
    const copy = new ViewSelection();
    copy.ranges = [];
    selection.ranges.forEach(range => copy.ranges.push(SelectionCellRange.clone(range)));

    return copy;
  }

  get range(): SelectionCellRange {
      return this.ranges[0];
  }
  
  // TODO: Uncomment if needed
  /*toString() {
      let text = "[ ";
      this.ranges.forEach(range => text += range.toString() + ",");

      return text.substr(0, text.length - 1) + " ]";
  }

  fromWijmoCellRange(grid: FlexGrid, range: WjCellRange) {
    this.ranges = [];

    if (range.col === 0 && range.col2 + 1 === grid.columns.length)
      this.ranges.push(SelectionCellRange.createRowSelection(range.row, range.row2));
    else this.ranges.push(SelectionCellRange.createCellSelection(range.row, range.col, range.row2, range.col2));
  }*/

  fromWijmoCellRanges(grid: FlexGrid, ranges: WjCellRange[]) {
    this.ranges = [];
    ranges.forEach(range => {
      if (grid && range.columnSpan === grid.columns.length)
        this.ranges.push(SelectionCellRange.createRowSelection(range.row, range.row2));
      else if (grid && range.rowSpan === grid.rows.length)
        this.ranges.push(SelectionCellRange.createColumnSelection(range.col, range.col2));
      else 
        this.ranges.push(SelectionCellRange.createCellSelection(range.row, range.col, range.row2, range.col2));
    });
  }

  get isSingleCell(): boolean {
    return this.ranges.length === 1 && this.ranges[0].isSingleCell;
  }

  get isSingleRowSelection(): boolean {
    return this.ranges.length === 1 && this.ranges[0].isRowSelection && this.ranges[0].topRow === this.ranges[0].bottomRow;
  }

  get isSingleColumnSelection(): boolean {
    return this.ranges.length === 1 && this.ranges[0].isColumnSelection;
  }

  get isSingleBlockSelection(): boolean {
    return this.ranges.length === 1 && this.ranges[0].isBlockSelection;
  }

  get isRowSelection(): boolean {
    let isRowSelection = false;
    if (this.ranges.length > 0) {
      const notRow = this.ranges.firstOrDefault(range => !range.isRowSelection);

      isRowSelection = !notRow;
    }

    return isRowSelection;
  }

  get isColumnSelection(): boolean {
    let isColumnSelection = false;
    if (this.ranges.length > 0) {
      const notColumn = this.ranges.firstOrDefault(range => !range.isColumnSelection);

      isColumnSelection = !notColumn;
    }

    return isColumnSelection;
  }

  get isBlockSelection(): boolean {
    let isBlockSelection = false;
    if (this.ranges.length > 0) {
      const notBlock = this.ranges.firstOrDefault(range => !range.isBlockSelection);

      isBlockSelection = !notBlock;
    }

    return isBlockSelection;
  }

  get isCellOrCellsSelection(): boolean {
    return this.ranges.length >= 1 && ! this.isRowSelection && ! this.isColumnSelection;
  }

  static moveSelectedCellBy(row: number, column: number, rowIncr: number, columnIncr: number, rowCount: number, columnCount: number, doWrapAround: boolean): {row: number; column: number} {
    // TODO: Do we really need wrap-around behavior? Or is it just making the logic here unnecessarily complex?

    row += rowIncr;
    column += columnIncr;

    if (column < 0) {
      if (doWrapAround) {
        row--;
        column = columnCount-1;
      } else {
        column = 0;  // min value
      }
    } else if (column >= columnCount) {
      if (doWrapAround) {
        row++;
        column = 0;
      } else {
        column = columnCount-1;  // max value
      }
    }

    if (row < 0) {
      if (doWrapAround) {
        row = rowCount; // this is OK - we have a blank row at the end
      } else {
        row = 0;  // min value
      }
    } else if (row === rowCount) {
        row = rowCount; // this is OK - we have a blank row at the end
    } else if (row > rowCount) {
      if (doWrapAround) {
        row = 0;
      }
    }

    return {row: row, column: column};
  }
}

export class SelectionCellRange {
  static readonly UnsetValue = -1;
  private static isNotSet(value: number): boolean {
    return value < 0;
  }

  static createCellSelection(r1: number, c1: number, r2?: number, c2?: number) {
    const range = new SelectionCellRange();
    range.setCellSelection(r1, c1, r2, c2);
    return range;
  }

  static createRowSelection(r1: number, r2?: number) {
    const range = new SelectionCellRange();
    range.setRowSelection(r1, r2);
    return range;
  }

  static createColumnSelection(c1: number, c2: number = SelectionCellRange.UnsetValue) {
    const range = new SelectionCellRange();
    range.setColumnSelection(c1, c2);
    return range;
  }

  static clone(range: SelectionCellRange) {
    const copy = new SelectionCellRange();
    copy._row1 = range.row1;
    copy._column1 = range.column1;
    copy._row2 = range.row1;
    copy._column2 = range.column2;

    return copy;
  }

  // TODO: Uncomment if needed
  /*toString() {
    if (this.isSingleCell)
        return "(Cell:" + this._row1 + "," + this.column1 + ")";

    if (
      this._column1 === this._column2 &&
      this.row1 === SelectionCellRange.UnsetValue &&
      this.row2 === SelectionCellRange.UnsetValue
    )
       return "(Column:" + this._column1 + ")";

    if (
      this._row1 === this._row2 &&
      this.column1 === SelectionCellRange.UnsetValue &&
      this.column2 === SelectionCellRange.UnsetValue
    )
       return "(Row:" + this._column1 + ")";

      return "(" + this._row1 + "," + this._column1 + "," + this._row2 + "," + this._column2 + ")"; 
  }*/

  private _row1: number;
  get row1(): number {
    return this._row1;
  }

  private _row2: number;
  get row2(): number {
    return this._row2;
  }

  private _column1: number;
  get column1(): number {
    return this._column1;
  }

  private _column2: number;
  get column2(): number {
    return this._column2;
  }

  get topRow(): number {
    return Math.min(this.row1, this.row2);
  }
  get bottomRow(): number {
    return Math.max(this.row1, this.row2);
  }

  get leftColumn(): number {
    return Math.min(this.column1, this.column2);
  }
  get rightColumn(): number {
    return Math.max(this.column1, this.column2);
  }

  // TODO: Uncomment if needed
  /*get isValid(): boolean {
    // TODO: Make all the required checks for valid points.
    return true;
  }*/

  get isSingleCell(): boolean {
    return (
      this.row1 !== SelectionCellRange.UnsetValue &&
      this.column1 !== SelectionCellRange.UnsetValue &&
      this.row1 === this.row2 &&
      this.column1 === this.column2
    );
  }

  get isBlockSelection(): boolean {
    return !(this.isSingleCell || this.isRowSelection || this.isColumnSelection);
  }

  get isRowSelection(): boolean {
    // If column is not set, it is rows only.
    // Only need to check row1, if it has no value then row2 have no value too.
    return SelectionCellRange.isNotSet(this.column1);
  }

  get isColumnSelection(): boolean {
    // If row is not set, it is columns only.
    // Only need to check row1, if it is not set then row2 will be unset also.
    return SelectionCellRange.isNotSet(this.row1);
  }

  setCellSelection(
    r1: number,
    c1: number,
    r2: number = SelectionCellRange.UnsetValue,
    c2: number = SelectionCellRange.UnsetValue
  ): void {
    // If r2 is not set, we use the value from r1 as the span.
    if (SelectionCellRange.isNotSet(r2))
      r2 = r1;

    // If c2 is not set, we use the value from c1 as the span.
    if (SelectionCellRange.isNotSet(c2))
      c2 = c1;

    this._row1 = r1;
    this._row2 = r2;
    this._column1 = c1;
    this._column2 = c2;
  }

  setRowSelection(r1: number, r2?: number): void {
    this.setCellSelection(r1, SelectionCellRange.UnsetValue, r2, SelectionCellRange.UnsetValue);
  }

  setColumnSelection(c1: number, c2: number): void {
    this.setCellSelection(SelectionCellRange.UnsetValue, c1, SelectionCellRange.UnsetValue, c2);
  }
}
