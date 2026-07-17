import { SpreadsheetRowCellCommandNames } from './spreadsheetrowcell-commandnames';

describe('SpreadsheetRowCellCommandNames', () => {
  // COVERAGE_ONLY
  it('coverage', () => {
    expect(SpreadsheetRowCellCommandNames.Undo).toBeDefined();
    expect(SpreadsheetRowCellCommandNames.Redo).toBeDefined();
    expect(SpreadsheetRowCellCommandNames.PrintView).toBeDefined();
    expect(SpreadsheetRowCellCommandNames.ExportView).toBeDefined();
  });
});

describe('SpreadsheetRowCellCommandNames static command name values', () => {
  it('should return correct command name when accessing AddNew', () => {
    expect(SpreadsheetRowCellCommandNames.AddNew).toBe('spreadsheetRowCell.AddNew');
  });

  it('should return correct command name when accessing Delete', () => {
    expect(SpreadsheetRowCellCommandNames.Delete).toBe('spreadsheetRowCell.Delete');
  });

  it('should return correct command name when accessing ClipboardCut', () => {
    expect(SpreadsheetRowCellCommandNames.ClipboardCut).toBe('spreadsheetRowCell.ClipboardCut');
  });

  it('should return correct command name when accessing ClipboardCopy', () => {
    expect(SpreadsheetRowCellCommandNames.ClipboardCopy).toBe('spreadsheetRowCell.ClipboardCopy');
  });

  it('should return correct command name when accessing ClipboardPaste', () => {
    expect(SpreadsheetRowCellCommandNames.ClipboardPaste).toBe('spreadsheetRowCell.ClipboardPaste');
  });

  it('should return correct command name when accessing ClipboardPasteInsert', () => {
    expect(SpreadsheetRowCellCommandNames.ClipboardPasteInsert).toBe('spreadsheetRowCell.ClipboardPasteInsert');
  });

  it('should return correct command name when accessing Filldown', () => {
    expect(SpreadsheetRowCellCommandNames.Filldown).toBe('spreadsheetRowCell.Filldown');
  });

  it('should return correct command name when accessing ModifyCells', () => {
    expect(SpreadsheetRowCellCommandNames.ModifyCells).toBe('spreadsheetRowCell.ModifyCells');
  });

  it('should return correct command name when accessing CombineLikeItems', () => {
    expect(SpreadsheetRowCellCommandNames.CombineLikeItems).toBe('spreadsheetRowCell.CombineLikeItems');
  });

  it('should return correct command name when accessing Refresh', () => {
    expect(SpreadsheetRowCellCommandNames.Refresh).toBe('spreadsheetRowCell.Refresh');
  });

  it('should return correct command name when accessing PrintView', () => {
    expect(SpreadsheetRowCellCommandNames.PrintView).toBe('spreadsheetRowCell.PrintView');
  });

  it('should return correct command name when accessing ExportView', () => {
    expect(SpreadsheetRowCellCommandNames.ExportView).toBe('spreadsheetRowCell.ExportView');
  });

  it('should return correct command name when accessing Undo', () => {
    expect(SpreadsheetRowCellCommandNames.Undo).toBe('spreadsheetRowCell.Undo');
  });

  it('should return correct command name when accessing Redo', () => {
    expect(SpreadsheetRowCellCommandNames.Redo).toBe('spreadsheetRowCell.Redo');
  });

  it('should return correct command name when accessing CollapseAllRows', () => {
    expect(SpreadsheetRowCellCommandNames.CollapseAllRows).toBe('spreadsheetRowCell.CollapseAllRows');
  });

  it('should return correct command name when accessing ExpandAllRows', () => {
    expect(SpreadsheetRowCellCommandNames.ExpandAllRows).toBe('spreadsheetRowCell.ExpandAllRows');
  });

  it('should return correct command name when accessing CollapseRow', () => {
    expect(SpreadsheetRowCellCommandNames.CollapseRow).toBe('spreadsheetRowCell.CollapseRow');
  });

  it('should return correct command name when accessing ExpandRow', () => {
    expect(SpreadsheetRowCellCommandNames.ExpandRow).toBe('spreadsheetRowCell.ExpandRow');
  });
});
