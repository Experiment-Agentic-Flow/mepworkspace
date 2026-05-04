import { SpreadsheetRowCellCommandNames } from './spreadsheetrowcell-commandnames';

describe('SpreadsheetRowCellCommandNames', () => { // COVERAGE_ONLY
  it('coverage', () => {
    expect(SpreadsheetRowCellCommandNames.Undo).toBeDefined();
    expect(SpreadsheetRowCellCommandNames.Redo).toBeDefined();
    expect(SpreadsheetRowCellCommandNames.PrintView).toBeDefined();
    expect(SpreadsheetRowCellCommandNames.ExportView).toBeDefined();
  })
})