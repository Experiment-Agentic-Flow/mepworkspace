import { SpreadsheetClipboard } from './spreadsheet-clipboard';
import { SpreadsheetClipboardCell } from './spreadsheet-clipboard-cell';
import { ColumnInfo, DataType } from '@hcworkspace/ecui/utils-common-model';

describe(SpreadsheetClipboard.name, () => {
  let subject: SpreadsheetClipboard;

  beforeEach(() => {
    jest.resetAllMocks();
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
    it('should create', () => {
      // COVERAGE_ONLY
      expect(subject).toBeDefined();
    });
  });

  describe('isEmpty', () => {
    it('should be true when no entries have been added', () => {
      expect(subject.isEmpty).toBe(true);
      expect(subject.getRows()).toEqual([]);
      expect(subject.getColumns()).toEqual([]);
      expect(subject.getCells()).toEqual([]);
    });

    it('should be false when row entries are present', () => {
      const entry = SpreadsheetClipboard.createRowDataEntry(1, { id: '1' }, 'row');
      subject.startClipboardChange();
      subject.addRow(entry);
      subject.endClipboardChange();

      expect(subject.isEmpty).toBe(false);
    });
  });

  describe('row clipboard data', () => {
    it('should contain row data and expose entries when rows are added and committed', () => {
      const entry1 = SpreadsheetClipboard.createRowDataEntry(1, { id: '1' }, 'row one');
      const entry2 = SpreadsheetClipboard.createRowDataEntry(2, { id: '2' }, 'row two');

      subject.startClipboardChange();
      subject.addRow(entry1);
      subject.addRow(entry2);
      subject.endClipboardChange();

      expect(subject.containsRowData).toBe(true);
      expect(subject.getRows()).toHaveLength(2);
      expect(subject.getRows()).toContain(entry1);
      expect(subject.getRows()).toContain(entry2);
    });

    it('should have entity and rowIndex set when row entry is created via createRowDataEntry', () => {
      const dataItem = { id: 'abc' };
      const entry = SpreadsheetClipboard.createRowDataEntry(5, dataItem, 'text');

      expect(entry.entity).toBe(dataItem);
      expect(entry.rowIndex).toBe(5);
      expect(entry.textValue).toBe('text');
    });

    it('should clear row data and return empty array when clear is called', () => {
      const entry = SpreadsheetClipboard.createRowDataEntry(1, { id: '1' }, 'row');
      subject.startClipboardChange();
      subject.addRow(entry);
      subject.endClipboardChange();

      subject.clear();

      expect(subject.containsRowData).toBe(false);
      expect(subject.getRows()).toEqual([]);
    });

    it('should clear existing column data when row data is added outside a clipboard change', () => {
      const colEntry = SpreadsheetClipboard.createColumnDataEntry(1, {} as ColumnInfo, '');
      subject.startClipboardChange();
      subject.addColumn(colEntry);
      subject.endClipboardChange();

      const rowEntry = SpreadsheetClipboard.createRowDataEntry(1, { id: '1' }, 'row');
      subject.addRow(rowEntry);

      expect(subject.containsRowData).toBe(true);
      expect(subject.containsColumnData).toBe(false);
    });
  });

  describe('column clipboard data', () => {
    it('should contain column data and expose entries when columns are added and committed', () => {
      const entry = SpreadsheetClipboard.createColumnDataEntry(3, {} as ColumnInfo, 'col text');

      subject.startClipboardChange();
      subject.addColumn(entry);
      subject.endClipboardChange();

      expect(subject.containsColumnData).toBe(true);
      expect(subject.getColumns()).toHaveLength(1);
      expect(subject.getColumns()[0].columnIndex).toBe(3);
    });

    it('should have columnInfo and columnIndex set when column entry is created via createColumnDataEntry', () => {
      const colInfo = { field: 'myField' } as unknown as ColumnInfo;
      const entry = SpreadsheetClipboard.createColumnDataEntry(7, colInfo, 'header');

      expect(entry.columnInfo).toBe(colInfo);
      expect(entry.columnIndex).toBe(7);
      expect(entry.textValue).toBe('header');
    });

    it('should clear existing row data when column data is added outside a clipboard change', () => {
      const rowEntry = SpreadsheetClipboard.createRowDataEntry(1, { id: '1' }, 'row');
      subject.startClipboardChange();
      subject.addRow(rowEntry);
      subject.endClipboardChange();

      const colEntry = SpreadsheetClipboard.createColumnDataEntry(1, {} as ColumnInfo, '');
      subject.addColumn(colEntry);

      expect(subject.containsColumnData).toBe(true);
      expect(subject.containsRowData).toBe(false);
    });
  });

  describe('cell clipboard data', () => {
    it('should contain cell data and expose entries when cells are added and committed', () => {
      const entry = SpreadsheetClipboard.createCellDataEntry(1, 2, 'fieldA', DataType.String, 'val', 'val text');

      subject.startClipboardChange();
      subject.addCell(entry);
      subject.endClipboardChange();

      expect(subject.containsCellData).toBe(true);
      expect(subject.getCells()).toHaveLength(1);
      expect(subject.getCells()[0].fieldName).toBe('fieldA');
      expect(subject.getCells()[0].rowIndex).toBe(1);
      expect(subject.getCells()[0].columnIndex).toBe(2);
    });

    it('should assign a default value from DataType when cell entry value is undefined', () => {
      const entry = SpreadsheetClipboard.createCellDataEntry(0, 0, 'name', DataType.String, undefined, '');

      expect(entry.value).toBeDefined();
    });

    it('should clear existing row data when cell data is added outside a clipboard change', () => {
      const rowEntry = SpreadsheetClipboard.createRowDataEntry(1, { id: '1' }, 'row');
      subject.startClipboardChange();
      subject.addRow(rowEntry);
      subject.endClipboardChange();

      const cellEntry = SpreadsheetClipboard.createCellDataEntry(1, 0, 'name', DataType.String, 'value', '');
      subject.addCell(cellEntry);

      expect(subject.containsCellData).toBe(true);
      expect(subject.containsRowData).toBe(false);
    });
  });

  describe('clipboard text generation', () => {
    it('should generate tab-separated row text when endClipboardChange is called with cell data', () => {
      const cell1 = SpreadsheetClipboard.createCellDataEntry(0, 0, 'name', DataType.String, 'hello', 'hello');
      const cell2 = SpreadsheetClipboard.createCellDataEntry(0, 1, 'name', DataType.String, 'goodbye', 'goodbye');

      subject.startClipboardChange();
      subject.addCell(cell1);
      subject.addCell(cell2);
      subject.endClipboardChange();

      expect(subject.clipboardAsText).toBe('hello\tgoodbye\n');
    });

    it('should clear structured data and store raw text when clipboardRawTextEntry is set', () => {
      const cell1 = SpreadsheetClipboard.createCellDataEntry(0, 0, 'name', DataType.String, 'hello', 'hello');
      subject.startClipboardChange();
      subject.addCell(cell1);
      subject.endClipboardChange();

      subject.clipboardRawTextEntry = 'raw value';

      expect(subject.clipboardRawTextEntry).toBe('raw value');
      expect(subject.containsCellData).toBe(false);
      expect(subject.containsRawText).toBe(true);
    });
  });

  describe('browser clipboard integration', () => {
    it('should read text from browser clipboard and update state when document is focused', (done) => {
      jest.spyOn(document, 'hasFocus').mockReturnValue(true);

      const mockClipboardText = 'hello';
      (navigator.clipboard.readText as jest.Mock).mockResolvedValue(mockClipboardText);
      (navigator.clipboard.writeText as jest.Mock).mockResolvedValue(undefined);

      subject.clipboardAsText = mockClipboardText;
      subject.clipboardRawTextEntry = 'hello2';
      subject.writeToBrowserClipboard();

      setTimeout(() => {
        subject.clipboardAsText = 'hello3';
        subject.readFromBrowserClipboard();
        setTimeout(() => {
          expect(subject.clipboardAsText).toBe(mockClipboardText);
          expect(subject.clipboardRawTextEntry).toBe(mockClipboardText);
          done();
        }, 10);
      }, 10);
    });

    it('should not be able to read or write text when document is not focused', () => {
      jest.spyOn(document, 'hasFocus').mockReturnValue(false);

      expect(subject.browserClipboard.canReadText()).toBe(false);
      expect(subject.browserClipboard.canWriteText()).toBe(false);
    });
  });
});
