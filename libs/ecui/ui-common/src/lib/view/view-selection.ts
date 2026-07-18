import { FlexGrid, CellRange as WjCellRange } from '@mescius/wijmo.grid';
import { SelectionCellRange } from './selection-cell-range';

export class ViewSelection {
  constructor(rowIndex?: number, columnIndex?: number) {
    this.ranges = [];

    if (rowIndex !== undefined && columnIndex !== undefined) {
      this.ranges.push(SelectionCellRange.createCellSelection(rowIndex, columnIndex, rowIndex, columnIndex));
    }
  }

  public ranges: SelectionCellRange[];

  static clone(selection: ViewSelection): ViewSelection {
    const copy = new ViewSelection();
    copy.ranges = [];
    selection.ranges.forEach((range) => copy.ranges.push(SelectionCellRange.clone(range)));

    return copy;
  }

  get range(): SelectionCellRange {
    return this.ranges[0];
  }

  fromWijmoCellRanges(grid: FlexGrid, ranges: WjCellRange[]) {
    this.ranges = [];
    ranges.forEach((range) => {
      if (grid && range.columnSpan === grid.columns.length) {
        this.ranges.push(SelectionCellRange.createRowSelection(range.row, range.row2));
      } else if (grid && range.rowSpan === grid.rows.length) {
        this.ranges.push(SelectionCellRange.createColumnSelection(range.col, range.col2));
      } else {
        this.ranges.push(SelectionCellRange.createCellSelection(range.row, range.col, range.row2, range.col2));
      }
    });
  }

  get isSingleCell(): boolean {
    return this.ranges.length === 1 && this.ranges[0].isSingleCell;
  }

  get isSingleRowSelection(): boolean {
    return (
      this.ranges.length === 1 && this.ranges[0].isRowSelection && this.ranges[0].topRow === this.ranges[0].bottomRow
    );
  }

  get isSingleColumnSelection(): boolean {
    return this.ranges.length === 1 && this.ranges[0].isColumnSelection;
  }

  get isSingleBlockSelection(): boolean {
    return this.ranges.length === 1 && this.ranges[0].isBlockSelection;
  }

  get isSingleColumnBlockSelection(): boolean {
    return this.isSingleBlockSelection && this.ranges[0].column1 === this.ranges[0].column2;
  }

  get isRowSelection(): boolean {
    let isRowSelection = false;
    if (this.ranges.length > 0) {
      const notRow = this.ranges.find((range) => !range.isRowSelection);

      isRowSelection = !notRow;
    }

    return isRowSelection;
  }

  get isColumnSelection(): boolean {
    let isColumnSelection = false;
    if (this.ranges.length > 0) {
      const notColumn = this.ranges.find((range) => !range.isColumnSelection);

      isColumnSelection = !notColumn;
    }

    return isColumnSelection;
  }

  get isBlockSelection(): boolean {
    let isBlockSelection = false;
    if (this.ranges.length > 0) {
      const notBlock = this.ranges.find((range) => !range.isBlockSelection);

      isBlockSelection = !notBlock;
    }

    return isBlockSelection;
  }

  get isCellOrCellsSelection(): boolean {
    return this.ranges.length >= 1 && !this.isRowSelection && !this.isColumnSelection;
  }

  static moveSelectedCellBy(
    row: number,
    column: number,
    rowIncr: number,
    columnIncr: number,
    rowCount: number,
    columnCount: number,
    doWrapAround: boolean
  ): { row: number; column: number } {
    // TODO: Do we really need wrap-around behavior? Or is it just making the logic here unnecessarily complex?

    row += rowIncr;
    column += columnIncr;

    if (column < 0) {
      if (doWrapAround) {
        row--;
        column = columnCount - 1;
      } else {
        column = 0; // min value
      }
    } else if (column >= columnCount) {
      if (doWrapAround) {
        row++;
        column = 0;
      } else {
        column = columnCount - 1; // max value
      }
    }

    if (row < 0) {
      if (doWrapAround) {
        row = rowCount; // this is OK - we have a blank row at the end
      } else {
        row = 0; // min value
      }
    } else if (row === rowCount) {
      row = rowCount; // this is OK - we have a blank row at the end
    } else if (row > rowCount) {
      if (doWrapAround) {
        row = 0;
      }
    }

    return { row: row, column: column };
  }
}
