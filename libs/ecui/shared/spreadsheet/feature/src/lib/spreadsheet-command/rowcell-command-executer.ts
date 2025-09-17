import { CommandState } from "libs/ecui/ui-common/src/lib/components/ui-commands/services/command-router";
import { SpreadsheetRowCellCommandExecuter } from '@hcworkspace/ecui/shared/spreadsheet/feature';
import { SpreadsheetClipboard, UndoableViewRecManager, UserAppSettingManager } from '@hcworkspace/ecui/ui-common';
import { ViewState, ViewTableRowsChangedReason, ViewRow, SnackbarService, ViewGroupRow, GroupMode, ViewInfoKeys } from "@hcworkspace/ecui/ui-common";
import { UndoableChange } from '@hcworkspace/ecui/utils-common-model';
import { UndoRedoStack, TrackableChangeUpdate, TrackableChangeAddRecord, TrackableChangeDeleteRecord } from "@hcworkspace/ecui/utils-common";
import { ChangeMethod, ChangeType } from "@hcworkspace/ecui/utils-common-model";
import { TranslocoService } from "@jsverse/transloco";
import { RowCellCommands } from "./row-cell-commands";

export abstract class RowCellCommandExecuter extends SpreadsheetRowCellCommandExecuter {
    rowCellCommands: RowCellCommands;
    constructor(commandPrefix: string, commandNames: Object, public viewState: ViewState, public clipboard: SpreadsheetClipboard, public undoRedoStack: UndoRedoStack,
        public snackbarService: SnackbarService, public translation: TranslocoService, public userAppSettingManager: UserAppSettingManager) {
        super(commandPrefix, commandNames);
        this.rowCellCommands = new RowCellCommands(viewState, clipboard, undoRedoStack, snackbarService, translation);
    }

    queryUndo(state: CommandState, arg?: any): boolean {
        const allow = this.undoRedoStack.canUndo;
        if (state) {
            state.isDisabled = ! allow;
        }
        return allow;
    }

    executeUndo(arg?: any): boolean {
        if (! this.queryUndo(undefined)) {
            return false;
        }

        return this.rowCellCommands.doExecuteUndo();
    }

    queryRedo(state: CommandState, arg?: any): boolean {
        const allow = this.undoRedoStack.canRedo;
        if (state)
          state.isDisabled = ! allow;
  
        return allow;
    }

    executeRedo(arg?: any): boolean {
        if (! this.queryRedo(undefined)) {
            return false;
        }

        return this.rowCellCommands.doExecuteRedo();
    }

    executeRefresh(arg?: any): boolean {
      return this.rowCellCommands.doExecuteRefresh();
    }

    public queryRefresh(state: CommandState, arg?: any): boolean {
        return true;
    }

    // Added just not to display "not find execute function"
    queryPrintView(state: CommandState, arg?: any): boolean { return true; }
    queryExportView(state: CommandState, arg?: any): boolean { return true; }
    executePrintView() {}
    executeExportView() {}

    
    public executeExpandAllRows(arg?: any): boolean {
        return this.rowCellCommands.doExecuteExpandCollapseAllRows(false);
    }

    public queryExpandAllRows(state: CommandState, arg?: any): boolean {
        return this.rowCellCommands.doQueryExpandCollapseAllRows(false, state);
    }

    public executeCollapseAllRows(arg?: any): boolean {
        return this.rowCellCommands.doExecuteExpandCollapseAllRows(true);
    }

    public queryCollapseAllRows(state: CommandState, arg?: any): boolean {
        return this.rowCellCommands.doQueryExpandCollapseAllRows(true, state);
    }

    public executeExpandRow(arg?: any): boolean {
      return this.rowCellCommands.doExecuteExpandCollapseRow(false);
    }

    public queryExpandRow(state: CommandState, arg?: any): boolean {
        return this.rowCellCommands.doQueryExpandCollapseRow(false, state);
    }

    public executeCollapseRow(arg?: any): boolean {
        return this.rowCellCommands.doExecuteExpandCollapseRow(true);
    }

    public queryCollapseRow(state: CommandState, arg?: any): boolean {
        return this.rowCellCommands.doQueryExpandCollapseRow(true, state);
    }

    public queryModifyCells(state: CommandState | undefined, arg?: any): boolean {
      if (state) {
        state.isDisabled = true;
        state.isHidden = true;
      }

      return false;
    }

    public executeModifyCells(arg?: any): boolean {
        return false;
    }

    public queryCombineLikeItems(state: CommandState | undefined, arg?: any): boolean {
      if (state) {
        state.isDisabled = true;
        state.isHidden = true;
      }

      return false;
    }

    public executeCombineLikeItems(arg?: any): boolean {
        return false;
    }
  }