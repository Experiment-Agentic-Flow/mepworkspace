import { TranslocoService } from '@jsverse/transloco';
import { LabEqUserRateColumnType } from "@hcworkspace/ecui/shared/labor-equip-databases/data-access";
import { LabEqRateTableMemberRow, LabEqRateTable } from "./lab-eq-rate-table";
import { LabEqRateTableViewRecManager } from "./labeqratetable-viewrec-manager";
import { RowCellCommandExecuter } from '@hcworkspace/ecui/shared/spreadsheet/feature';
import { SpreadsheetClipboard, SpreadsheetClipboardCell, UserAppSettingManager } from '@hcworkspace/ecui/ui-common';
import { LabEqRateTableMemberCommandNames } from './labeqratetable-member-commandnames';
import { CommandState, ModalAdapter, SnackbarService, ViewRow, ViewState, ViewTableRowsChangedReason } from "@hcworkspace/ecui/ui-common";
import { FormatParse, UndoRedoStack } from "@hcworkspace/ecui/utils-common";
import { ColumnInfo, DataType, ChangeMethod } from "@hcworkspace/ecui/utils-common-model";
import { ViewSelection } from "@hcworkspace/ecui/ui-common";;

export class LabEqRateTableMemberSpreadsheetRowCellCommandExecuter extends RowCellCommandExecuter {

  constructor(
    viewState: ViewState,
    clipboard: SpreadsheetClipboard,
    undoRedoStack: UndoRedoStack,
    snackbarService: SnackbarService,
    translation: TranslocoService,
    modalAdapters: ModalAdapter[],
    userAppSettingManager: UserAppSettingManager
  ) {
    super(
      "labEqRateTableMemberRowCell",
      LabEqRateTableMemberCommandNames,
      viewState,
      clipboard,
      undoRedoStack,
      snackbarService,
      translation,
      userAppSettingManager
    );
    this.viewState = viewState;
    this.clipboard = clipboard;
    this.snackbarService = snackbarService;
    this.translation = translation;
  }

  public executeRefresh(arg?: any): boolean {
    const viewState = this.viewState;
    const selection = viewState.getSelection();
    if (selection.ranges.length) {
      const row = selection.ranges[0].row1;
      const column = selection.ranges[0].column1;
      viewState.refreshGrid(ViewTableRowsChangedReason.refresh, (rows: ViewRow[]) => viewState.setSelectionToCell(row, column));
    }
    return true;
  }

  public queryRefresh(state: CommandState, arg?: any): boolean {
    return true;
  }

  public executeFilldown(arg?: any): boolean {
    if (!this.queryFilldown(undefined)) {
      return false;
    }

    this.viewState.filldown();

    return true;
  }

  public queryFilldown(state: CommandState | undefined, arg?: any): boolean {
    const allow = this.viewState.queryFilldown(false);
    if (state) {
      state.isDisabled = !allow;
    }

    return allow;
  }


  public executeDelete(arg?: any): boolean {
    //For multiselect, delete key is working when delete icon is in disabled state too
    //so checking condition in spreadsheet
    if (this.queryDelete(undefined, arg)) {
      const selection = this.viewState.getSelection();

      if (selection.isSingleCell) {
        this.viewState.deleteSelection();
      }
    }

    return true;
  }

  public queryDelete(state: CommandState | undefined, arg?: any): boolean {
    let canDelete = false;
    const selection = this.viewState.getSelection();
    if (selection.isSingleCell) {
      const cells = this.viewState.getSelectedCellIndexes();
      // Select a cell and double click a row header then cells will be undef
      if (!cells || !cells.length || !cells[0]) {
        return canDelete;
      }

      // isSingleCell means cells.length === 1
      const row = this.viewState.viewTable.getRowByIndex(cells[0].rowIndex);
      const col = this.viewState.getColumnAtIndex(cells[0].colIndex);
      if (ViewRow.isDataItemRow(row) && row.dataItem instanceof LabEqRateTableMemberRow) {
        canDelete = row.dataItem.fieldChangeAllowed(col.fieldName, ChangeMethod.CellDelete);

        // For user rate columns, only allow delete for Amount type (not Percent)
        if (canDelete && LabEqRateTableMemberRow.isUserRateColumnFieldName(col.fieldName)) {
          const memberRow = row.dataItem;
          // Derive the userRateColumn directly from the column index encoded in the field name
          // (e.g. "memberUserRates[1].amount" → index 1) so the lookup is not affected by
          // a sparse or differently-ordered memberUserRates array.
          const fieldParts = col.fieldName.split('[');
          const colIndex = parseInt(fieldParts[1]?.split(']')[0]);
          const userRateColumn = isNaN(colIndex)
            ? undefined
            : memberRow.labEqRateTable?.userRateColumns?.[colIndex];
          canDelete = userRateColumn?.valueType === LabEqUserRateColumnType.Amount;
        }
      }
    }

    if (state) {
      state.isDisabled = !canDelete;
    }

    return canDelete;
  }

  public queryClipboardCut(state: CommandState, arg?: any): boolean {
    let canCut = false;
    const selection = this.viewState.getSelection();

    if (selection.isSingleCell) {
      const cells = this.viewState.getSelectedCellIndexes();
      // Select a cell and double click a row header then cells will be undef
      if (!cells || !cells.length || !cells[0]) {
        return canCut;
      }

      if (state) {
        //ToolbarHelper.updateCellOverrides(this.translation, state, selection.isSingleCell);
      }

      const row = this.viewState.viewTable.getRowByIndex(cells[0].rowIndex);
      const col = this.viewState.getColumnAtIndex(cells[0].colIndex);
      if (ViewRow.isDataItemRow(row) && row.dataItem instanceof LabEqRateTableMemberRow) {
        canCut = row.dataItem.fieldChangeAllowed(col.fieldName, ChangeMethod.CellCut);
      }
    }

    if (state) {
      state.isDisabled = !canCut;
    }

    return canCut;
  }

  public executeClipboardCut(arg?: any): boolean {
    let actionCompleted = false;
    const selection = this.viewState.getSelection();

    if (selection.isSingleCell) {
      const cells = this.viewState.getSelectedCellIndexes();
      if (this.doClipboardCopyCells(this.clipboard, this.viewState, cells)) {
        actionCompleted = true;
        this.executeDelete();
      }
    }

    if (actionCompleted) {
      const vrm = this.viewState.viewRecManager as LabEqRateTableViewRecManager;
      this.clipboard.viewRecParent = vrm.viewRecParent;
    }

    return actionCompleted;
  }

  public executeClipboardCopy(arg?: any): boolean {
    let actionCompleted = false;
    try {
      const selection = this.viewState.getSelection();

      if (selection.isCellOrCellsSelection) {
        const cells = this.viewState.getSelectedCellIndexes();
        actionCompleted = this.doClipboardCopyCells(this.clipboard, this.viewState, cells);
      }

      if (actionCompleted) {
        const vrm = this.viewState.viewRecManager as LabEqRateTableViewRecManager;
        this.clipboard.viewRecParent = vrm.viewRecParent;
      }
    } catch (ex) {
      console.log('executeClipboardCopy exception' + JSON.stringify(ex));
    }

    return actionCompleted;
  }

  public doClipboardCopyCells(
    clipboard: SpreadsheetClipboard,
    viewState: ViewState,
    cells: { rowIndex: number; colIndex: number }[]
  ): boolean {
    let actionCompleted = false;
    clipboard.clear();
    if (cells.length) {
      try {
        this.clipboard.startClipboardChange();

        cells.forEach((cell) => {
          const row = viewState.getRowAtIndex(cell.rowIndex);
          if (row && ViewRow.isDataItemRow(row) && cell.colIndex < viewState.columns.length) {
            const columnInfo = viewState.columns[cell.colIndex];
            const dataType = columnInfo.dataType;
            let fieldName = columnInfo.fieldName;
            let value = viewState.getFieldValue(row.dataItem as object, fieldName);
            //let valueToStoreOnBrowser = value;

            const entry = SpreadsheetClipboard.createCellDataEntry(
              cell.rowIndex,
              cell.colIndex,
              fieldName,
              dataType,
              value,
              this.viewState.getFormattedGridText(row, columnInfo)
            );
            //entry.cellData.actualValue = value;
            //entry.cellData.displayValue = value;
            actionCompleted = true;
            clipboard.addCell(entry);
          }
        });
      } finally {
        this.clipboard.endClipboardChange();
      }
    }

    return actionCompleted;
  }

  public queryClipboardCopy(state: CommandState, arg?: any): boolean {
    let canCopy = false;
    const selection = this.viewState.getSelection();
    if (selection.isSingleCell) {
      const cells = this.viewState.getSelectedCellIndexes();
      // Select a cell and double click a row header then cells will be undef
      if (!cells || !cells.length || !cells[0]) {
        return canCopy;
      }

      if (state) {
        //ToolbarHelper.updateCellOverrides(this.translation, state, selection.isSingleCell);
      }

      const row = this.viewState.viewTable.getRowByIndex(cells[0].rowIndex);
      canCopy = row && ViewRow.isDataItemRow(row);
    }

    if (state) {
      state.isDisabled = !canCopy;
    }

    return canCopy;
  }


  public executeClipboardPaste(arg?: any): boolean {
    const viewState = this.viewState;
    const vrm = viewState.viewRecManager as LabEqRateTableViewRecManager;
    let pasteCompleted = false;
    let laborRateTable: LabEqRateTable;
    //let clipboardEntryValue : any;//can be a string or an object at times

    const laborRateTableDest = vrm.viewRecParent as LabEqRateTable;
    //const estimateSource = this.clipboard.viewRecParent as Estimate;

    // MEPTW-3183
    laborRateTable = laborRateTableDest;
    // if (estimateDest.id !== estimateSource.id) {
    //   // pasting item to the different estimate
    //    estimate = estimateDest;
    // } else {
    //   // pasting item to the same estimate
    //    estimate = estimateSource;
    // }

    if (this.clipboard.containsCellData) {
      const cells = this.clipboard.getCells();
      if (cells.length === 1) {
        const entry = cells[0];
        const selection = this.viewState.getSelection();

        if (selection.isSingleCell) {
          pasteCompleted = this.checkAndPasteValueToCell(laborRateTable, entry);
        }
      }
    } else if (this.clipboard.containsRawText) {
      const selection = this.viewState.getSelection();

      if (selection.isSingleCell) {
        pasteCompleted = this.checkAndPasteValueToCell(laborRateTable, this.clipboard.clipboardRawTextEntry);
      }
    }

    return pasteCompleted;
  }

  public executeClipboardPasteInsert(arg?: any): boolean {
    return false;
  }

  public queryClipboardPasteInsert(state: CommandState | undefined, arg?: any): boolean {
    const allow = false
    if (state) {
      state.isDisabled = !allow;
    }

    return allow;
  }


  public checkAndPasteValueToCell(laborRateTable: LabEqRateTable, entryOrString: SpreadsheetClipboardCell | string): boolean {
    const selection = this.viewState.getSelection();
    const row = this.viewState.getRowAtIndex(selection.ranges[0].row1);
    const entity = ViewRow.isDataItemRow(row) ? row.dataItem as LabEqRateTableMemberRow : undefined;
    const columnInfo = this.viewState.columns[selection.ranges[0].column1];
    let entry: SpreadsheetClipboardCell;

    if (typeof entryOrString === 'string') {
      let value: string | number | boolean | Date = entryOrString;
      if (columnInfo.dataType === DataType.Number) {
        value = FormatParse.parseFloatFromFormat(entryOrString, columnInfo.format);
      } else if (columnInfo.dataType === DataType.Date) {
        value = FormatParse.parseDate(entryOrString, columnInfo.format);
      } else if (columnInfo.dataType === DataType.Boolean) {
        value = FormatParse.parseBoolean(entryOrString, columnInfo.format);
      }

      entry = SpreadsheetClipboard.createCellDataEntry(
        selection.ranges[0].row1,
        selection.ranges[0].column1,
        columnInfo.fieldName,
        columnInfo.dataType,
        value,
        entryOrString
      );
    } else {
      entry = entryOrString;
    }

    if (ViewRow.isDataItemRow(row) && entry.columnIndex < this.viewState.columns.length) {
      if (columnInfo && columnInfo.dataType === entry.dataType) {
        let fieldName = columnInfo.fieldName;
        let dataType = columnInfo.dataType;

        const allowPaste = this.allowPasteToCell(entry.value, row.dataItem, fieldName, dataType, laborRateTable, entry);

        if (allowPaste && entity) {
          this.viewState.applyUserChange(entity, fieldName, entry.value, ChangeMethod.CellPaste);
          return true;
        }
      }
    }
    return false;
  }

  public allowPasteToCell(
    value: string | number | boolean | Date | object,
    entity: LabEqRateTableMemberRow,
    destFieldName: string,
    destDataType: DataType,
    laborRateTable: LabEqRateTable,
    copiedCell: SpreadsheetClipboardCell
  ): boolean {
    let allowPaste = false;

    if (entity.fieldChangeAllowed(destFieldName, ChangeMethod.CellPaste)) {
      allowPaste = true;

      if (entity instanceof LabEqRateTableMemberRow) {
        const item = entity as LabEqRateTableMemberRow;

        if (destDataType !== copiedCell.dataType) {
          allowPaste = false;
        } else {
          // TODO
        }
      }
    }
    return allowPaste;
  }

  canPasteEntity(entity: LabEqRateTableMemberRow, viewRecTypeId: string): boolean {
    if (!(entity instanceof LabEqRateTableMemberRow) || viewRecTypeId !== entity.typeId) {
      return false;
    }
    return true;
  }


  public queryClipboardPaste(state: CommandState, arg?: any): boolean {
    // assume disabled
    if (state) {
      state.isDisabled = true;
    }

    if (this.clipboard.isEmpty) {
      return false;
    }

    let canPaste = false;
    const viewState = this.viewState;
    const selection = viewState.getSelection();
    const range = selection.ranges[0];

    if (!range) {
      return false;
    }

    const col = viewState.getColumnAtIndex(range.column1);
    const row = viewState.getRowAtIndex(range.row1);
    const vrm = this.viewState.viewRecManager as LabEqRateTableViewRecManager;
    const laEqRateTable = vrm.viewRecParent as LabEqRateTable;

    if (this.clipboard.containsCellData) {
      const cells = this.clipboard.getCells();
      canPaste = this.canPasteCells(state, cells, row, col, selection);
    } else if (this.clipboard.containsRawText) {
      // For some reason, FireFox may have undef row
      if (
        selection.isSingleCell &&
        ViewRow.isDataItemRow(row)) {
        canPaste = this.canPasteRawTextClipboardValue(this.clipboard.clipboardRawTextEntry, col, row, laEqRateTable);
      }
    }

    if (state) {
      state.isDisabled = !canPaste;
    }

    return canPaste;
  }

  public canPasteCells(state: CommandState, cells: SpreadsheetClipboardCell[], row: ViewRow, col: ColumnInfo, selection: ViewSelection): boolean {
    const vrm = this.viewState.viewRecManager as LabEqRateTableViewRecManager;
    const laEqRateTable = vrm.viewRecParent as LabEqRateTable;

    let canPaste = false;
    if (!cells) {
      return canPaste;
    }

    if (state) {
      //ToolbarHelper.updateCellOverrides(this.translation, state, cells.length <= 1);
    }

    if (cells.length === 1 && col && selection) {
      const copiedCell = cells[0];
      let fieldName = col.fieldName;
      let dataType = col.dataType;
      const range = selection.ranges[0];

      canPaste =
        row &&
        ViewRow.isDataItemRow(row) &&
        selection.isSingleCell &&
        range &&
        range.column1 !== -1 &&
        col.dataType === copiedCell.dataType &&
        row.dataItem instanceof LabEqRateTableMemberRow &&
        row.dataItem.fieldChangeAllowed(fieldName, ChangeMethod.CellPaste);

      if (canPaste && row.dataItem instanceof LabEqRateTableMemberRow) {
        const item = row.dataItem as LabEqRateTableMemberRow;
        canPaste = this.allowPasteToCell(copiedCell.value, item, fieldName, dataType, laEqRateTable, copiedCell);
      }
    }
  }

  public canPasteRawTextClipboardValue(text: string, column: ColumnInfo, row: ViewRow, laborRateTable: LabEqRateTable): boolean {
    let canPaste = false;

    if (row.dataItem instanceof LabEqRateTableMemberRow) {
      const item = row.dataItem as LabEqRateTableMemberRow;
      // TODO
    }

    if (column.dataType === DataType.Number) {
      const parsedValue = FormatParse.parseFloatFromFormat(text, column.format, true);
      canPaste = !isNaN(parsedValue);
    } else if (column.dataType === DataType.String) {
      canPaste = true;
    } else if (column.dataType === DataType.Boolean) {
      canPaste = text === JSON.stringify(true) || text === JSON.stringify(false) ? true : false;
    }

    return canPaste;
  }

}
