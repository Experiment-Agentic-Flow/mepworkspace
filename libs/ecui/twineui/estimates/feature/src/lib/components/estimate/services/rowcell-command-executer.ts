import { CommandState } from "libs/ecui/ui-common/src/lib/components/ui-commands/services/command-router";
import { SpreadsheetRowCellCommandExecuter } from "libs/ecui/ui-common/src/lib/components/spreadsheet/spreadsheet-command/spreadsheetrowcell-command-executer";
import { SpreadsheetClipboard } from "libs/ecui/ui-common/src/lib/components/spreadsheet/spreadsheet-clipboard/spreadsheet-clipboard";
import { ViewState, ViewTableRowsChangedReason, ViewRow, UndoableChange, SnackbarService, SnackbarEntryMessageType, SnackbarEntryActionType } from "@hcworkspace/ecui/ui-common";
import { ChangeMethod, ChangeType, UndoRedoStack, TrackableChangeUpdate, TrackableChangeAddRecord, TrackableChangeDeleteRecord } from "@hcworkspace/ecui/utils-common";
import { EstimatingEntity } from "../../../data/TwineRec";
import { EstimateViewRecManager } from "../../../data/EstimateViewRecManager";
import { TranslocoService } from "@ngneat/transloco";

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

    // tslint:disable-next-line: member-ordering
    canPasteEntity(entity: EstimatingEntity, viewRecTypeId: string): boolean {
        if (!(entity instanceof EstimatingEntity) || viewRecTypeId !== entity.typeId)
            return false;
        return true;
    }

    // Added just not to display "not find execute function"
    queryPrintView(state: CommandState, arg?: any): boolean { return true; }
    queryExportView(state: CommandState, arg?: any): boolean { return true; }
    executePrintView() {}
    executeExportView() {}

    queryFind(state: CommandState, arg?: any): boolean {
        const allow = true;
        if (state)
          state.isDisabled = ! allow;
  
        return allow;
    }
   
    executeFind(arg?: any): boolean {
        if (! this.queryFind(undefined)) {
            return false;
        }

        // TODO

        return true;
    }

}