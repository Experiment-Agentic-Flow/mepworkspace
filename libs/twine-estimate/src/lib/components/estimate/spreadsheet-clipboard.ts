import { CellRange, Row } from "@grapecity/wijmo.grid";
import { ViewRow } from "./spreadsheet/view/ViewRow";
import { EstimatingEntity } from './spreadsheet/data/TwineRec';

export class SpreadsheetClipboard {
  entities: EstimatingEntity[] = [];
  rowItemIds: string[] = [];

  // Find selected rows and copy their item ids to rowItemIds, ignoring dummies
  rememberRowItemIds(selectedRanges: CellRange[], gridRows: Array<Row>, numCols: number): void {
    this.rowItemIds.clear();
    
    SpreadsheetClipboard.getRowsFromSelectedRanges(selectedRanges, gridRows, numCols).forEach((row: ViewRow) => {
      if (! ViewRow.isDummyRow(row)) {
        this.rowItemIds.push(row.dataItem['id']);
      }
    });
  }

  // Dictionary to store rows to delete (when Delete or Backspace is hit)
  // Maps a row's index to tuple of item's ID and marked (or not)
  itemsToDelete: {[row: number]: [string, boolean]} = {}

  rememberRows(selectedRanges: CellRange[], gridRows: Array<Row>, numCols: number): void {
    if (Object.keys(this.itemsToDelete).length == 0) {
      // Remember rows
      SpreadsheetClipboard.getRowsFromSelectedRanges(selectedRanges, gridRows, numCols).forEach((row: ViewRow) => {
        if (!ViewRow.isDummyRow(row)) {
          this.itemsToDelete[row.index] = [row.dataItem['id'], false];
        }
      });
    }
  }

  markAndCount(row: number): boolean {
    if (this.itemsToDelete.hasOwnProperty(row)) {
      // Mark
      this.itemsToDelete[row][1] = true;

      // Count marked
      let cnt = 0;
      const keys = Object.keys(this.itemsToDelete);
      keys.forEach(key => {
        if (this.itemsToDelete[key][1]) {
          ++cnt;
        }
      });

      // All marked?
      return cnt == keys.length;
    }
    return false;
  }

  private static getRowsFromSelectedRanges(selectedRanges: CellRange[], gridRows: Array<Row>, numCols: number): Row[] {
    const rows: Row[] = [];
    selectedRanges.forEach(range => {
      if (range.topRow != range.bottomRow) {
        for (let i = range.topRow; i <= range.bottomRow; i++) {
          rows.push(gridRows[i]);  
        }
      } else if (range.columnSpan == numCols) {
        rows.push(gridRows[range.topRow]);
      }
    });
    return rows;
  }
}