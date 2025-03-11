import { SpreadsheetRowCellCommandNames } from './spreadsheetrowcell-commandnames';

describe('SpreadsheetRowCellCommandNames', () => {
    it('coverage', () => {
        expect(SpreadsheetRowCellCommandNames.Undo).toBeDefined();
        expect(SpreadsheetRowCellCommandNames.Redo).toBeDefined();
        expect(SpreadsheetRowCellCommandNames.PrintView).toBeDefined();
        expect(SpreadsheetRowCellCommandNames.ExportView).toBeDefined();
    })
})