import {
  SnackbarService,
  ViewState,
  ModalAdapter,
  CommandState,
  ViewInfoKeys,
} from '@hcworkspace/ecui/ui-common';
import {
  UndoRedoStack,
} from '@hcworkspace/ecui/utils-common';
import { TranslocoService } from '@jsverse/transloco';

export class ModifyCellsCommand  {
    constructor (
      public viewState: ViewState,
      public undoRedoStack: UndoRedoStack,
      public snackbarService: SnackbarService,
      public translation: TranslocoService,
      private modalAdapter: ModalAdapter) {

    }

    public queryCommand(state: CommandState, arg?: any): boolean {
      const selection = this.viewState.getSelection();
      const viewInfo = this.viewState.getViewInfo();
      const isEstimateItems = !(viewInfo.key === ViewInfoKeys.TotalsPage || viewInfo.key === ViewInfoKeys.WbsItems);

      let canModify = isEstimateItems;

      // We always allow modify if as long as we don't have row selection.
      // If the user has selected an inappropriate set of cells, the Modify dialog 
      // will inform them.
      if (selection.isRowSelection) {
        canModify = false;
      } 

      if (state) {
        state.isDisabled = !canModify;
        state.isHidden = !isEstimateItems;
      }

      return canModify;
    }

    public executeCommand(arg?: any): boolean {
      if (this.queryCommand(undefined, arg)) {
        alert("Modify Cells has been invoked")
        return true;
      }

      return false;
    }
  }