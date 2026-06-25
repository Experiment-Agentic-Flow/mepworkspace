import { TranslocoService } from '@jsverse/transloco';
import { CommandState, SnackbarService, SpreadsheetClipboard, SpreadsheetClipboardCell, UserAppSettingManager, ViewRow, ViewState } from "@hcworkspace/ecui/ui-common";
import { FieldPath, UndoRedoStack } from "@hcworkspace/ecui/utils-common";
import { ColumnInfo, ChangeType, ChangeMethod } from "@hcworkspace/ecui/utils-common-model";
import { ViewSelection } from  "@hcworkspace/ecui/ui-common";import { SpreadsheetRowCellCommandNames } from '@hcworkspace/ecui/shared/spreadsheet/feature';
import { RowCellCommandExecuter } from '@hcworkspace/ecui/shared/spreadsheet/feature';
import { ItemLookupTableRow } from './item-lookup-table-row';
import { ItemLookupTableItemCell } from './item-lookup-table-item-cell';
import { ItemLookupTableVariableCell } from './item-lookup-table-variable-cell';
import { ItemLookupTableViewRecManager } from './item-lookup-table-viewrec-manager';

export class ItemLookupTableSpreadsheetRowCellCommandExecuter extends RowCellCommandExecuter {

  constructor(
    viewState: ViewState,
    clipboard: SpreadsheetClipboard,
    undoRedoStack: UndoRedoStack,
    snackbarService: SnackbarService,
    translation: TranslocoService, 
    userAppSettingManager: UserAppSettingManager
  ) {
    super(
      "spreadsheetRowCell", // prefix of command names that this will process
      SpreadsheetRowCellCommandNames,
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

  //=============================================================================
  // queryFilldown : Query handler for Filldown
  //=============================================================================
  public queryFilldown(state: CommandState | undefined, arg?: any): boolean {
    const allow = this.viewState.queryFilldown(false);
    if (state) {
      state.isDisabled = !allow;
    }

    return allow;
  }

  //=============================================================================
  // executeFilldown : Execute handler for Filldown
  //=============================================================================
  public executeFilldown(): boolean {
    if (!this.queryFilldown(undefined)) {
      return false;
    }
    
    this.viewState.filldown();

    return true;
  }

  private canDeleteByMethod(changeMethod: ChangeMethod) {
    let canDelete = false;
    const selection = this.viewState.getSelection();
    if (this.isItemCellsSelection(selection)) {
      const cells = this.viewState.getSelectedCellIndexes();

      canDelete = cells.every((cell) => {
        const row = this.viewState.viewTable.getRowByIndex(cell.rowIndex);
        const columnInfo = this.viewState.columns[cell.colIndex];
        if (!(ViewRow.isDataItemRow(row) && row.dataItem instanceof ItemLookupTableRow)) {
          return false;
        } 
        
        if (!columnInfo || !row.dataItem.fieldChangeAllowed(columnInfo.fieldName, changeMethod)) {
          return false;
        }

        return true;
      });
    }

    return canDelete;
  }

  //=============================================================================
  // queryDelete : Query handler for Delete
  //=============================================================================  
  public queryDelete(state: CommandState | undefined, arg?: any): boolean {
    let canDelete = this.canDeleteByMethod(ChangeMethod.CellDelete);

    if (state) {
      state.isDisabled = !canDelete;
    }

    return canDelete;
  }

  //=============================================================================
  // executeDelete : Execute handler for Delete
  //=============================================================================    
  public executeDelete(arg?: any): boolean {
    const vrm = this.viewState.viewRecManager as ItemLookupTableViewRecManager;

    try {
      vrm.batchChangeBegin(ChangeType.Update, ChangeMethod.CellDelete);

      if (this.queryDelete(undefined, arg)) {
        const cells = this.viewState.getSelectedCellIndexes();

        cells.forEach((cell) => {
          const row = this.viewState.viewTable.getRowByIndex(cell.rowIndex);
          const columnInfo = this.viewState.columns[cell.colIndex];
          if (ViewRow.isDataItemRow(row) && (row.dataItem instanceof ItemLookupTableRow)) {
            const itemLookupTableRow = row.dataItem as ItemLookupTableRow;
            // Only an already-populated cell can be deleted. Skipping empty cells avoids
            // pushing a no-op entry onto the undo/redo stack (userChangedField only does a
            // reference comparison, so a fresh empty cell would otherwise register as a change).
            if (ItemLookupTableRow.isItemCellFieldName(columnInfo.fieldName) && itemLookupTableRow.itemCell.itemId) {
              // Pass a fresh empty cell as the new value WITHOUT pre-mutating the row.
              // applyUserChange compares the row's current cell (old value) against this
              // new cell; pre-mutating would make old === new, so userChangedField would
              // report "no change" and the delete would never reach the undo/redo stack.
              const emptyCell = new ItemLookupTableItemCell("", "", "");
              this.viewState.applyUserChange(itemLookupTableRow, columnInfo.fieldName, emptyCell, ChangeMethod.CellDelete);
            }
          }
        });
      }
    } finally {
      vrm.batchChangeEnd(ChangeType.Update, ChangeMethod.CellDelete);
    }

    return true;
  }

  //=============================================================================
  // queryClipboardCut : Query handler for ClipboardCut
  //=============================================================================    
  public queryClipboardCut(state: CommandState, arg?: any): boolean {
    let canCut = this.canDeleteByMethod(ChangeMethod.CellCut) && this.queryClipboardCopy(state, arg);

    if (state) {
      state.isDisabled = !canCut;
    }

    return canCut;
  }

  //=============================================================================
  // executeClipboardCut : Execute handler for ClipboardCut
  //=============================================================================    
  public executeClipboardCut(arg?: any): boolean {
    const vrm = this.viewState.viewRecManager as ItemLookupTableViewRecManager;
    let actionCompleted = false;

    if (!this.queryClipboardCut(undefined)) {
      return false;
    }
    
    try {
      vrm.batchChangeBegin(ChangeType.Update, ChangeMethod.CellCut)

      const selection = this.viewState.getSelection();

      if (this.isItemCellsSelection(selection)) {
        const cells = this.viewState.getSelectedCellIndexes();
        if (this.doClipboardCopyCells(this.clipboard, cells)) {
          actionCompleted = true;
          this.executeDelete();
        }
      }

      if (actionCompleted) {
        this.clipboard.viewRecParent = vrm.viewRecParent;
      }
    } finally {
      vrm.batchChangeEnd(ChangeType.Update, ChangeMethod.CellCut);
    }

    return actionCompleted;
  }

  //=============================================================================
  // queryClipboardCopy : Query handler for ClipboardCopy
  //=============================================================================     
  public queryClipboardCopy(state: CommandState, arg?: any): boolean {
    let canCopy = false;
    const selection = this.viewState.getSelection();

    if (this.isItemCellsSelection(selection)) {
      const cells = this.viewState.getSelectedCellIndexes();

      if (state) {
        //ToolbarHelper.updateCellOverrides(this.translation, state, selection.isSingleCell);
      }

      canCopy = true;
      cells.forEach((cell) => {
        const row = this.viewState.viewTable.getRowByIndex(cell.rowIndex);
        const columnInfo = this.viewState.columns[cell.colIndex];
        if (!(ViewRow.isDataItemRow(row) && row.dataItem instanceof ItemLookupTableRow)) {
          canCopy = false;
        } else if (!columnInfo) {
          canCopy = false;
        }
      });
    }

    if (state) {
      state.isDisabled = !canCopy;
    }

    return canCopy;
  }

  //=============================================================================
  // executeClipboardCopy : Execute handler for ClipboardCopy
  //=============================================================================    
  public executeClipboardCopy(arg?: any): boolean {
    let actionCompleted = false;

    try {
      const selection = this.viewState.getSelection();

      if (this.isItemCellsSelection(selection)) {
        const cells = this.viewState.getSelectedCellIndexes();
        actionCompleted = this.doClipboardCopyCells(this.clipboard, cells);
        if (actionCompleted) {
          const vrm = this.viewState.viewRecManager as ItemLookupTableViewRecManager;
          this.clipboard.viewRecParent = vrm.viewRecParent;
        }
      }
    } catch (ex) {
      console.log("executeClipboardCopy exception" + JSON.stringify(ex));
    } 

    return actionCompleted;
  }

  //=============================================================================
  // queryClipboardPaste : Query handler for ClipboardPaste
  //============================================================================= 
  public queryClipboardPaste(state: CommandState, arg?: any): boolean {
    // assume disabled
    if (state) {
      state.isDisabled = true;
    }

    if (this.clipboard.isEmpty) {
      return false;
    }

    const selection = this.viewState.getSelection();

    if (!this.isItemCellsSelection(selection)) {
      return false;
    }

    let canPaste = false;

    if (this.clipboard.containsCellData) {
      const cells = this.clipboard.getCells();
      if (cells.every((cell) => cell.value instanceof ItemLookupTableItemCell)) {
        // make sure the shape of the vertical block matches.  That is to say, if the user copied three vertical cells, 
        // the selection on the spreadsheet must be thrree vertical cells before a paste is allowed.
        canPaste = cells.length === (Math.abs(selection.range.row1 - selection.range.row2)+1);
      }
    }

    if (state) {
      state.isDisabled = !canPaste;
    }

    return canPaste;
  }

  //=============================================================================
  // executeClipboardPaste : Execute handler for ClipboardPaste
  //============================================================================= 
  public executeClipboardPaste(arg?: any): boolean {
    const vrm = this.viewState.viewRecManager as ItemLookupTableViewRecManager;
    let pasteCompleted = false;

    try {
      const selection = this.viewState.getSelection();
        
      vrm.batchChangeBegin(ChangeType.Update, ChangeMethod.CellPaste);

      if (this.clipboard.containsCellData && this.isItemCellsSelection(selection)) {
        const columnInfo = this.viewState.columns[selection.range.column1];
        let cells = this.clipboard.getCells().filter(cell => cell.columnIndex === 0);
        
        // shift the cells to start at index zero
        let minRow = cells.map(cell => cell.rowIndex).min();
        cells.forEach((cell) => cell.rowIndex -= minRow);

        cells.forEach((cell) => {
          const row = this.viewState.getRowAtIndex(selection.range.row1 + cell.rowIndex);
          let pasteCellCompleted = this.checkAndPasteValueToCell(row, columnInfo, cell);
          if (pasteCellCompleted) {
            pasteCompleted = true;
          }
        });
      }
    } finally {
      vrm.batchChangeEnd(ChangeType.Update, ChangeMethod.CellPaste);
    }

    return pasteCompleted;
  }

  //=============================================================================
  // queryClipboardPasteInsert : Query handler for ClipboardPasteInsert
  //============================================================================= 
  public queryClipboardPasteInsert(state: CommandState | undefined, arg?: any): boolean {
    const allow = false
    if (state) {
      state.isDisabled = !allow;
    }

    return allow;
  }
  
  //=============================================================================
  // executeClipboardPasteInsert : Execute handler for ClipboardPasteInsert
  //============================================================================= 
    public executeClipboardPasteInsert(arg?: any): boolean {
      return false;
  }

  //=============================================================================
  // Support methods
  //============================================================================= 

  public isItemCellsSelection(selection: ViewSelection) {
    // only allow operations on the Item cells
    if (!((selection.isSingleCell || selection.isSingleColumnBlockSelection) && selection.range?.column1 === 0)) {
      return false;
    }

    const row1 = this.viewState.getRowAtIndex(selection.range.row1);
    const row2 = this.viewState.getRowAtIndex(selection.range.row2);
    
    return ViewRow.isDataItemRow(row1) && ViewRow.isDataItemRow(row2);
  }

  public doClipboardCopyCells(
    clipboard: SpreadsheetClipboard,
    cells: { rowIndex: number; colIndex: number }[]
  ): boolean {
    let actionCompleted = false;

    clipboard.clear();
    if (cells.length) {
      try {
        this.clipboard.startClipboardChange();

        cells.forEach((cell) => {
          const row = this.viewState.getRowAtIndex(cell.rowIndex);
          if (row && ViewRow.isDataItemRow(row) && cell.colIndex < this.viewState.columns.length) {
            const columnInfo = this.viewState.columns[cell.colIndex];
            const dataType = columnInfo.dataType;
            let fieldName = columnInfo.fieldName;
            let value = this.viewState.getFieldValue(row.dataItem as object, fieldName);
            if (fieldName === FieldPath.nameof<ItemLookupTableRow>("itemCell")) {
              const itemLookupTableRow = row.dataItem as ItemLookupTableRow
              // make fresh cell as the copied value
              value = new ItemLookupTableItemCell(itemLookupTableRow.itemCell.itemId, itemLookupTableRow.itemCell.code, itemLookupTableRow.itemCell.description);
            }

            const entry = SpreadsheetClipboard.createCellDataEntry(
              cell.rowIndex,
              cell.colIndex,
              fieldName,
              dataType,
              value,
              this.viewState.getFormattedGridText(row, columnInfo)
            );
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

  public checkAndPasteValueToCell(
    row: ViewRow, 
    columnInfo: ColumnInfo, 
    entry: SpreadsheetClipboardCell): boolean {

    const entity = row ? row.dataItem as ItemLookupTableRow : undefined;

    if (ViewRow.isDataItemRow(row) && entry.columnIndex === 0) {
      if (columnInfo) {
        let fieldName = columnInfo.fieldName;

        const allowPaste = this.allowPasteToCell(entry.value, row.dataItem, fieldName);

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
    entity: ItemLookupTableRow,
    destFieldName: string,
  ): boolean {
    let allowPaste = false;

    if (ItemLookupTableRow.isItemCellFieldName(destFieldName) && entity.fieldChangeAllowed(destFieldName, ChangeMethod.CellPaste)) {
      if (entity instanceof ItemLookupTableRow && value instanceof ItemLookupTableItemCell) {
        allowPaste = true;
      }
    }

    return allowPaste;
  }

  public executeAddNew(arg?: any): boolean {
    return false;
  }

  public queryAddNew(state: CommandState, arg?: any): boolean {
    return false;
  }
}
