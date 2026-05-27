import { SpreadsheetClipboard } from './spreadsheet-clipboard';
import { SpreadsheetClipboardCell } from './spreadsheet-clipboard-cell';
import { ColumnInfo, DataType } from "@hcworkspace/ecui/utils-common-model";

describe(SpreadsheetClipboard.name, () => {
  let subject: SpreadsheetClipboard;

  beforeEach(() => {
    // Mock navigator.clipboard
    Object.assign(navigator, {
      clipboard: {
        readText: jest.fn(),
        writeText: jest.fn(),
        read: jest.fn(),
        write: jest.fn(),
      },
    });

    subject = new SpreadsheetClipboard();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('component creation', () => {
    it('should create', () => { // COVERAGE_ONLY
      expect(subject).toBeDefined();
    });
  });

  // Tests that exercise multiple methods/properties are grouped under 'general'
  describe('general', () => {
    it('should create entries', () => {
      const entry = SpreadsheetClipboard.createRowDataEntry(1, {}, "");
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


      subject.addRow(entry);
      subject.clipboardAsText = 'hello'
      subject.addColumn(entryCol);
      subject.addCell(entryCell);
    });
  });

  describe('endClipboardChange', () => {
    it('should begin end', () => {
      subject.clear();
      const cell1 = SpreadsheetClipboard.createCellDataEntry(0,0,"name", DataType.String, "hello", "hello");
      const cell2 = SpreadsheetClipboard.createCellDataEntry(0,1,"name", DataType.String, "goodbye", "goodbye");
      cell1.value = "hello";
      cell2.value = "goodbye";

      subject.startClipboardChange();
      subject.addCell(cell1);
      subject.addCell(cell2);
      subject.endClipboardChange();

      expect(subject.clipboardAsText).toBe("hello\tgoodbye\n");

      subject.clipboardRawTextEntry = "hello";
      expect(subject.clipboardRawTextEntry).toBe("hello");
    });
  });

  describe('readFromBrowserClipboard', () => {
    it('should be able to read text is the document is focused', (done) => {
      try {
        jest.spyOn(document, 'hasFocus').mockReturnValue(true);

        const mockClipboardText = "hello";
        (navigator.clipboard.readText as jest.Mock).mockResolvedValue(mockClipboardText);
        (navigator.clipboard.writeText as jest.Mock).mockResolvedValue(undefined);

        subject.clipboardAsText = mockClipboardText;
        subject.clipboardRawTextEntry = "hello2";
        subject.writeToBrowserClipboard();

        // Wait for async clipboard operations
        setTimeout(() => {
          subject.clipboardAsText = "hello3";
          subject.readFromBrowserClipboard();
          setTimeout(() => {
            expect(subject.clipboardAsText).toBe(mockClipboardText);
            expect(subject.clipboardRawTextEntry).toBe(mockClipboardText);
            done();
          }, 10);
        }, 10);
      } catch (e) {
        done(e);
      }
    });

  });

  describe('browserClipboard', () => {
    it('should not be able to read text if the document is not focused', () => {
      jest.spyOn(document, 'hasFocus').mockReturnValue(false);
      expect(subject.browserClipboard.canReadText()).toBe(false);
      expect(subject.browserClipboard.canWriteText()).toBe(false);
    });
  });

});
