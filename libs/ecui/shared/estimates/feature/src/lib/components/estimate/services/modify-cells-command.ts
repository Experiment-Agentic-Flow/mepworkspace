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
import {
  DataType,
} from '@hcworkspace/ecui/utils-common-model';
import { TranslocoService } from '@jsverse/transloco';

export class ModifyCellsCellData {
  rowIndex: number;
  columnIndex: number;

  fieldName: string;
  dataType: DataType;
  value: string | number;

  constructor(rowIndex : number, columnIndex : number) {
    this.rowIndex = rowIndex;
    this.columnIndex = columnIndex;
  }  
}

export class ModifyCellsCommand  {
    selectedCells: ModifyCellsCellData[] = [];

    constructor (
      public viewState: ViewState,
      public undoRedoStack: UndoRedoStack,
      public snackbarService: SnackbarService,
      public translation: TranslocoService,
      private modalAdapter: ModalAdapter) {

    }

    public queryCommand(state: CommandState, arg?: any): boolean {
      const selection = this.viewState.getSelection();
      let canModify = true;

      // We always allow modify if as long as we don't have row selection.
      // If the user has selected an inappropriate set of cells, the Modify dialog 
      // will inform them.
      if (selection.isRowSelection) {
        canModify = false;
      }

      if (state) {
        state.isDisabled = !canModify;
          
        const viewInfo = this.viewState.getViewInfo();
        if (viewInfo.key === ViewInfoKeys.TotalsPage || viewInfo.key === ViewInfoKeys.WbsItems) {
          state.isHidden = !canModify;
        }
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