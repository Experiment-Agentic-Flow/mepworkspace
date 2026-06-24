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
    if (SelectionCellRange.isNotSet(r2)) {
      r2 = r1;
    }

    // If c2 is not set, we use the value from c1 as the span.
    if (SelectionCellRange.isNotSet(c2)) {
      c2 = c1;
    }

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
