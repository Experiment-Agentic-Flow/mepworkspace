import { CellRange, Row } from "@grapecity/wijmo.grid";
import { SpreadsheetClipboard } from './spreadsheet-clipboard';
import { ViewRow } from "./spreadsheet/view/ViewRow";

describe('RowClipboard', () => {
  let subject: SpreadsheetClipboard;
  let selectedRanges: CellRange[];
  let rows: Array<ViewRow>;

  beforeEach(() => {
    subject = new SpreadsheetClipboard();
  });

  it('should create', () => {
    expect(subject).toBeDefined();
    expect(subject.rowItemIds.length).toBe(0);
    expect(Object.keys(subject.itemsToDelete).length).toBe(0);
  });

  it('should rememberRowItemIds', () => {
    setup();
    subject.rememberRowItemIds(selectedRanges, rows, 2);
    expect(subject.rowItemIds.length).toBe(1);
    expect(subject.rowItemIds[0]).toBe('1');
  });

  it('should rememberRows', () => {
    setup();
    
    subject.rememberRows(selectedRanges, rows, 2);
    expect(Object.keys(subject.itemsToDelete).length).toBe(1);
    expect(subject.itemsToDelete[0][1]).toBeFalsy();

    expect(subject.markAndCount(0)).toBeTruthy();
    expect(subject.itemsToDelete[0][1]).toBeTruthy();
  });

  function setup() {
    selectedRanges = [new CellRange(0, 0, 1, 1), new CellRange(2, 0, 2, 0)];

    let row1 = new ViewRow();
    row1.dataItem = {id: '1'};
    row1._idx = 0;

    let row2 = ViewRow.createPaddingRow();
    row2._idx = 1;

    let row3 = ViewRow.createPaddingRow();
    row3._idx = 2;

    rows = new Array<ViewRow>();
    rows.push(row1, row2, row3);
  }
});