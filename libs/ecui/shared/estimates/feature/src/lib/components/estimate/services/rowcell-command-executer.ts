import { CommandState } from "libs/ecui/ui-common/src/lib/components/ui-commands/services/command-router";
import { SpreadsheetRowCellCommandExecuter } from "libs/ecui/ui-common/src/lib/components/spreadsheet/spreadsheet-command/spreadsheetrowcell-command-executer";
import { SpreadsheetClipboard } from "libs/ecui/ui-common/src/lib/components/spreadsheet/spreadsheet-clipboard/spreadsheet-clipboard";
import { ViewState, ViewTableRowsChangedReason, ViewRow, SnackbarService, SnackbarEntryMessageType, SnackbarEntryActionType, ViewGroupRow, GroupMode, ViewInfoKeys } from "@hcworkspace/ecui/ui-common";
import { UndoableChange } from '@hcworkspace/ecui/utils-common-model';
import { UndoRedoStack, TrackableChangeUpdate, TrackableChangeAddRecord, TrackableChangeDeleteRecord } from "@hcworkspace/ecui/utils-common";
import { ChangeMethod, ChangeType } from "@hcworkspace/ecui/utils-common-model";
import { EstimateViewRecManager } from "../../../data/EstimateViewRecManager";
import { TranslocoService } from "@ngneat/transloco";

// TODO: fix this so it is no estimate-specific

export abstract class RowCellCommandExecuter extends SpreadsheetRowCellCommandExecuter {
    constructor(commandPrefix: string, commandNames: Object, public viewState: ViewState, public clipboard: SpreadsheetClipboard, public undoRedoStack: UndoRedoStack,
        public snackbarService: SnackbarService, public translation: TranslocoService) {
        super(commandPrefix, commandNames);
    }

    queryUndo(state: CommandState, arg?: any): boolean {
        const allow = this.undoRedoStack.canUndo;
        if (state) {
            state.isDisabled = ! allow;
        }
        return allow;
    }

    protected applyUiContext(uiContext: { components: { component: any, data: any }[]}) {
        const vrm = this.viewState.viewRecManager as EstimateViewRecManager;
        vrm.applyUiContext(uiContext);
    }

    protected doUndoRedo(uc: UndoableChange, isRedo: boolean, uiContext: object): boolean {
        const vrm = this.viewState.viewRecManager as EstimateViewRecManager;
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

    executeUndo(arg?: any): boolean {
        if (! this.queryUndo(undefined)) {
            return false;
        }

        if (this.undoRedoStack.canUndo) {
            const isRedo = false;
            const vrm = this.viewState.viewRecManager as EstimateViewRecManager;
            const ure = this.undoRedoStack.undo();
            this.applyUiContext(ure.uiContext);

            if (ure.changes.length == 1) {
              this.doUndoRedo(ure.changes[0], isRedo, ure.uiContext);
            } else if (ure.changes.length > 1) {
                try {
                    this.viewState.batchGridOpBegin();
                    vrm.estimateDataAccess.batchAddBegin();
                    vrm.estimateDataAccess.batchDeleteBegin();
                    vrm.estimateDataAccess.batchUpdateBegin();
                    ure.changes.forEach(entry => this.doUndoRedo(entry, isRedo, ure.uiContext));
                } finally {
                    vrm.estimateDataAccess.batchUpdateEnd();
                    vrm.estimateDataAccess.batchDeleteEnd();
                    vrm.estimateDataAccess.batchAddEnd();
                    this.viewState.batchGridOpEnd();
                }
            }

          const selection = this.viewState.getSelection();
          this.viewState.gridSelectionChangedHandler(selection);
        }

        return true;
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

        if (this.undoRedoStack.canRedo) {
            const isRedo = true;
            const ure = this.undoRedoStack.redo();
            const vrm = this.viewState.viewRecManager as EstimateViewRecManager;
            this.applyUiContext(ure.uiContext);
            
            if (ure.changes.length == 1) {
                this.doUndoRedo(ure.changes[0], isRedo, ure.uiContext);
            } else if (ure.changes.length > 1) {
                try {
                    this.viewState.batchGridOpBegin();
                    vrm.estimateDataAccess.batchAddBegin();
                    vrm.estimateDataAccess.batchDeleteBegin();
                    vrm.estimateDataAccess.batchUpdateBegin();
                    ure.changes.forEach(entry => {
                          this.doUndoRedo(entry, isRedo, ure.uiContext);
                    });
                } finally {
                    vrm.estimateDataAccess.batchUpdateEnd();
                    vrm.estimateDataAccess.batchDeleteEnd();
                    vrm.estimateDataAccess.batchAddEnd();
                    this.viewState.batchGridOpEnd();
                }
            }

            const selection = this.viewState.getSelection();
            this.viewState.gridSelectionChangedHandler(selection);            
        }
    }

    doBatchEndClipboardDelete(changeMethod: ChangeMethod ) {
        const deleteWasCut: boolean = (changeMethod === ChangeMethod.RowCut);
        this.viewState.viewRecManager.batchChangeEnd(ChangeType.Delete, (count: number) => this.batchDeleteCompleted(count, deleteWasCut));
    }

    batchDeleteCompleted(count: number, deleteWasCut: boolean) {
        if (!deleteWasCut) {
            console.log("DEV TODO: removeApplyToMark. 2 ways of delete: Trashcan or More.Delete, each w/ different impl., hence the former not calling removeApplyToMark")
        }
        if (this.snackbarService && !deleteWasCut) {
            const message = this.translation.translate<string>("estimates.snackbar.estimateItemDeletedSuccess", { value: count });
            this.snackbarService.show("twineworkspace-estimates", SnackbarEntryMessageType.Success, message, SnackbarEntryActionType.None);
        }
    }

    batchAddCompleted(count: number) {
        if (this.snackbarService) {
            const message = this.translation.translate<string>("estimates.snackbar.estimateItemAddedSuccess", { value: count });        
            this.snackbarService.show("twineworkspace-estimates", SnackbarEntryMessageType.Success, message, SnackbarEntryActionType.None);
        }
    }

    executeRefresh(arg?: any): boolean {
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

    public queryRefresh(state: CommandState, arg?: any): boolean {
        return true;
    }

    // tslint:disable-next-line: member-ordering
    // canPasteEntity(entity: EstimatingEntity, viewRecTypeId: string): boolean {
    //     if (!(entity instanceof EstimatingEntity) || viewRecTypeId !== entity.typeId)
    //         return false;
    //     return true;
    // }

    // Added just not to display "not find execute function"
    queryPrintView(state: CommandState, arg?: any): boolean { return true; }
    queryExportView(state: CommandState, arg?: any): boolean { return true; }
    executePrintView() {}
    executeExportView() {}

    
    public executeExpandAllRows(arg?: any): boolean {
        return this.doExecuteExpandCollapseAllRows(false);
    }

    public queryExpandAllRows(state: CommandState, arg?: any): boolean {
        return this.doQueryExpandCollapseAllRows(false, state);
    }

    public executeCollapseAllRows(arg?: any): boolean {
        return this.doExecuteExpandCollapseAllRows(true);
    }

    public queryCollapseAllRows(state: CommandState, arg?: any): boolean {
        return this.doQueryExpandCollapseAllRows(true, state);
    }

    private doExecuteExpandCollapseAllRows(collapse: boolean): boolean {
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

    private doQueryExpandCollapseAllRows(collapse: boolean, state: CommandState, arg?: any): boolean {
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

    public executeExpandRow(arg?: any): boolean {
      return this.doExecuteExpandCollapseRow(false);
    }

    public queryExpandRow(state: CommandState, arg?: any): boolean {
        return this.doQueryExpandCollapseRow(false, state);
    }

    public executeCollapseRow(arg?: any): boolean {
        return this.doExecuteExpandCollapseRow(true);
    }

    public queryCollapseRow(state: CommandState, arg?: any): boolean {
        return this.doQueryExpandCollapseRow(true, state);
    }

    private doExecuteExpandCollapseRow(collapse: boolean): boolean {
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

    private doQueryExpandCollapseRow(collapse: boolean, state: CommandState, arg?: any): boolean {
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