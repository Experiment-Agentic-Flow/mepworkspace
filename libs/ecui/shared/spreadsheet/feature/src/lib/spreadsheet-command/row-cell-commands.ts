import { CommandState } from "libs/ecui/ui-common/src/lib/components/ui-commands/services/command-router";
import { SpreadsheetRowCellCommandExecuter } from '@hcworkspace/ecui/shared/spreadsheet/feature';
import { SpreadsheetClipboard, UndoableViewRecManager } from '@hcworkspace/ecui/ui-common';
import { ViewState, ViewTableRowsChangedReason, ViewRow, SnackbarService, ViewGroupRow, GroupMode, ViewInfoKeys } from "@hcworkspace/ecui/ui-common";
import { UndoableChange } from '@hcworkspace/ecui/utils-common-model';
import { UndoRedoStack, TrackableChangeUpdate, TrackableChangeAddRecord, TrackableChangeDeleteRecord } from "@hcworkspace/ecui/utils-common";
import { ChangeMethod, ChangeType } from "@hcworkspace/ecui/utils-common-model";
import { TranslocoService } from "@jsverse/transloco";

export class RowCellCommands  {
    constructor(public viewState: ViewState, public clipboard: SpreadsheetClipboard, public undoRedoStack: UndoRedoStack,
        public snackbarService: SnackbarService, public translation: TranslocoService) {
    }

    applyUiContext(uiContext: { components: { component: any, data: any }[]}) {
        const vrm = this.viewState.viewRecManager as UndoableViewRecManager;
        vrm.applyUiContext(uiContext);
    }

    doUndoRedo(uc: UndoableChange, isRedo: boolean, uiContext: object): boolean {
        const vrm = this.viewState.viewRecManager as UndoableViewRecManager;
        let result = false;
        if (uc instanceof TrackableChangeUpdate) {
          result = vrm.doUndoRedoFieldChange(uc, isRedo, uiContext);
        } else if (uc instanceof TrackableChangeAddRecord) {
          result = vrm.doUndoRedoAddChange(uc, isRedo, uiContext);
        } else if (uc instanceof TrackableChangeDeleteRecord) {
          result = vrm.doUndoRedoDeleteChange(uc, isRedo, uiContext);
        }

        return result;
    }

    doExecuteUndo(arg?: any): boolean {
        if (this.undoRedoStack.canUndo) {
            const isRedo = false;
            const vrm = this.viewState.viewRecManager;
            const ure = this.undoRedoStack.undo();
            this.applyUiContext(ure.uiContext);

            if (ure.changes.length == 1) {
              this.doUndoRedo(ure.changes[0], isRedo, ure.uiContext);
            } else if (ure.changes.length > 1) {
                try {
                    this.viewState.batchGridOpBegin();
                    vrm.batchChangeBegin(ChangeType.Add, ChangeMethod.Undo);
                    vrm.batchChangeBegin(ChangeType.Update, ChangeMethod.Undo);
                    vrm.batchChangeBegin(ChangeType.Delete, ChangeMethod.Undo);
                    ure.changes.forEach(entry => this.doUndoRedo(entry, isRedo, ure.uiContext));
                } finally {
                    vrm.batchChangeEnd(ChangeType.Add, ChangeMethod.Undo);
                    vrm.batchChangeEnd(ChangeType.Update, ChangeMethod.Undo);
                    vrm.batchChangeEnd(ChangeType.Delete, ChangeMethod.Undo);
                    this.viewState.batchGridOpEnd();
                }
            }

          const selection = this.viewState.getSelection();
          this.viewState.gridSelectionChangedHandler(selection);
        }

        return true;
    }


    doExecuteRedo(): boolean {
        if (this.undoRedoStack.canRedo) {
            const isRedo = true;
            const ure = this.undoRedoStack.redo();
            const vrm = this.viewState.viewRecManager;
            this.applyUiContext(ure.uiContext);
            
            if (ure.changes.length == 1) {
                this.doUndoRedo(ure.changes[0], isRedo, ure.uiContext);
            } else if (ure.changes.length > 1) {
                try {
                    this.viewState.batchGridOpBegin();
                    vrm.batchChangeBegin(ChangeType.Add, ChangeMethod.Redo);
                    vrm.batchChangeBegin(ChangeType.Update, ChangeMethod.Redo);
                    vrm.batchChangeBegin(ChangeType.Delete, ChangeMethod.Redo);
                    ure.changes.forEach(entry => {
                          this.doUndoRedo(entry, isRedo, ure.uiContext);
                    });
                } finally {
                    vrm.batchChangeEnd(ChangeType.Add, ChangeMethod.Redo);
                    vrm.batchChangeEnd(ChangeType.Update, ChangeMethod.Redo);
                    vrm.batchChangeEnd(ChangeType.Delete, ChangeMethod.Redo);
                    this.viewState.batchGridOpEnd();
                }
            }

            const selection = this.viewState.getSelection();
            this.viewState.gridSelectionChangedHandler(selection);            
        }

        return true;        
    }

    doExecuteRefresh(): boolean {
        const viewState = this.viewState;
        const selection = viewState.getSelection();
        const rowIndex = selection.ranges[0]?.row1 ?? 0;
        const columnIndex = selection.ranges[0]?.column1 ?? 0;

        if (selection.isRowSelection) {
            viewState.refreshGrid(ViewTableRowsChangedReason.refresh, (rows: ViewRow[]) => viewState.setSelectionToRow(rowIndex));
        } else if (selection.isColumnSelection) {
            viewState.refreshGrid(ViewTableRowsChangedReason.refresh, (rows: ViewRow[]) => viewState.setSelectionToColumn(columnIndex));
        } else {
            viewState.refreshGrid(ViewTableRowsChangedReason.refresh, (rows: ViewRow[]) => viewState.setSelectionToCell(rowIndex, columnIndex));
        }
              
        return true;
    }

    doExecuteExpandCollapseAllRows(collapse: boolean): boolean {
        const viewState = this.viewState;
        const numberOfRows = viewState.getRowCount();
        for (let index = 0; index < numberOfRows; ++index) {
          const row = viewState.getRowAtIndex(index);          
          if (row instanceof ViewGroupRow) {
            if ( ! row.isCollapsed && collapse)
              row.isCollapsed = true;
            else if (row.isCollapsed && ! collapse)
              row.isCollapsed = false;
          }
        }

        return true;
    }

    doQueryExpandCollapseAllRows(collapse: boolean, state: CommandState, arg?: any): boolean {
      const viewState = this.viewState;
      const vi = viewState.getViewInfo();
      let canDo = false;

      if (vi.key == ViewInfoKeys.Takeoff) {
        canDo = true;
      } else {
        const hasGroupRows = viewState.sorts.any(sort => sort.grouping != GroupMode.None);
        if (hasGroupRows)
          canDo = true;
      }

      if (state) {
        state.isHidden = ! canDo;
        state.isDisabled = ! canDo;
      }
      
      return canDo;
    }

    doExecuteExpandCollapseRow(collapse: boolean): boolean {
      const viewState = this.viewState;
      const activeRow = viewState.getActiveRow();
      if (activeRow instanceof ViewGroupRow) {
        if ( ! activeRow.isCollapsed && collapse)
          activeRow.isCollapsed = true;
        else if (activeRow.isCollapsed && ! collapse)
          activeRow.isCollapsed = false;
      }

      return true;
  }

    doQueryExpandCollapseRow(collapse: boolean, state: CommandState, arg?: any): boolean {
      const viewState = this.viewState;
      const activeRow = viewState.getActiveRow();
      
      let canDo = false;
      if (activeRow instanceof ViewGroupRow) {
        if (collapse && ! activeRow.isCollapsed)
          canDo = true;
        else if (activeRow.isCollapsed && ! collapse)
          canDo = true;
      }

      if (state) {
        state.isHidden = ! canDo;
        state.isDisabled = ! canDo;
      }

      return canDo;
    }
  }