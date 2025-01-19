import { SpreadsheetClipboard, SpreadsheetClipboardCell } from './spreadsheet-clipboard';
import { ColumnInfo, DataType } from "@hcworkspace/ecui/utils-common";

describe(SpreadsheetClipboard.name, () => {
  let subject: SpreadsheetClipboard;

  beforeEach(() => {
    subject = new SpreadsheetClipboard();
  });

  it('should create', () => {
    expect(subject).toBeDefined();
  });

  it('should create entries', () => {
    const entry = SpreadsheetClipboard.createRowDataEntry(1, {});
    expect(subject.isEmpty).toBe(true);
    expect(subject.getRows()).toBeDefined();
    expect(subject.getColumns()).toBeDefined();
    expect(subject.getCells()).toBeDefined();

    subject.clear();
    expect(entry.entity).toBeDefined();
    subject.startClipboardChange();
    subject.addRow(entry);
    subject.addRow(entry);
    subject.endClipboardChange();

    expect(subject.containsRowData).toBe(true);

    subject.clear();
    const entryCol = SpreadsheetClipboard.createColumnDataEntry(1, {} as ColumnInfo, "");
    expect(entryCol.columnInfo ).toBeDefined();
    subject.startClipboardChange();
    subject.addColumn(entryCol);
    subject.addColumn(entryCol);
    subject.endClipboardChange();
    expect(subject.containsColumnData).toBe(true);
    expect(subject.getColumns()).toBeDefined();

    subject.clear();
    const entryCell = SpreadsheetClipboard.createCellDataEntry(1, 2, "name", DataType.String, undefined, "");
    expect(entryCell.fieldName).toBeDefined();
    subject.startClipboardChange();
    subject.addCell(entryCell);
    subject.addCell(entryCell);
    subject.endClipboardChange();
    expect(subject.containsCellData).toBe(true);
    expect(subject.getCells()).toBeDefined();

    // Just for coverage
    subject.startClipboardChange();
    subject.addRow(entry);
    subject.addColumn(entryCol);
    subject.addCell(entryCell);
    subject.endClipboardChange();

    
    subject.addRow(entry, 'a');
    subject.clipboardAsText = 'hello'
    subject.addColumn(entryCol,'a');
    subject.addCell(entryCell,'a');
  });

  it('should write to browser clipboard', (done) => {
    subject.clipboardAsText = "hello";
    subject.writeToBrowserClipboard()
    subject.readFromBrowserClipboard()
    expect(subject.clipboardAsText).toBe("hello");
    done();
  });  

  it('should begin end', () => {
    const cell = new SpreadsheetClipboardCell(0,0);
    cell.value = "goodbye"

    subject.startClipboardChange();
    subject.addCell(cell);
    subject.addCell(cell);
    subject.endClipboardChange();

    expect(subject.clipboardAsText).toBe("goodbye\tgoodbye");

    subject.clipboardRawTextEntry = "hello";
    expect(subject.clipboardRawTextEntry).toBe("hello");
  });  


});
