export class SpreadsheetRowCellCommandNames {
  static get Delete(): string { return "spreadsheetRowCell.Delete"; }
  static get ClipboardCut(): string { return "spreadsheetRowCell.ClipboardCut"; }
  static get ClipboardCopy(): string { return "spreadsheetRowCell.ClipboardCopy"; }
  static get ClipboardPaste(): string { return "spreadsheetRowCell.ClipboardPaste"; }
  static get Filldown(): string { return "spreadsheetRowCell.Filldown"; }
  static get Refresh(): string { return "spreadsheetRowCell.Refresh"; }
  static get ClipboardPasteInsert(): string { return "spreadsheetRowCell.ClipboardPasteInsert"; }

  static get PrintView(): string { return "spreadsheetRowCell.PrintView"; }
  static get ExportView(): string { return "spreadsheetRowCell.ExportView"; }

  static get Undo(): string { return "spreadsheetRowCell.Undo"; }
  static get Redo(): string { return "spreadsheetRowCell.Redo"; }

  static get EstimateItemExplorer(): string { return "spreadsheetRowCell.EstimateItemExplorer"; }

  static get RepriceEstimateItem(): string { return "spreadsheetRowCell.RepriceEstimateItem"; }
  static get RepriceCostLibraryItem(): string { return "spreadsheetRowCell.RepriceCostLibraryItem"; }

  static get Find(): string { return "spreadsheetRowCell.Find"; }

  static get CollapseAllRows(): string { return "spreadsheetRowCell.CollapseAllRows"; }
  static get ExpandAllRows(): string { return "spreadsheetRowCell.ExpandAllRows"; }
  static get CollapseRow(): string { return "spreadsheetRowCell.CollapseRow"; }
  static get ExpandRow(): string { return "spreadsheetRowCell.ExpandRow"; }
}