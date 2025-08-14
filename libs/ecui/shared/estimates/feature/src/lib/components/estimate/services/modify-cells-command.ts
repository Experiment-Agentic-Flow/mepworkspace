import {
  SnackbarService,
  ViewState,
  ModalAdapter,
  SnackbarEntryMessageType,
  SnackbarEntryActionType,
  CommandState,
  ViewInfoKeys,
} from '@hcworkspace/ecui/ui-common';
import {
  FieldPath,
  UndoRedoStack,
} from '@hcworkspace/ecui/utils-common';
import {
  ChangeMethod,
  DataType,
  ChangeType,
  FieldInfo,
} from '@hcworkspace/ecui/utils-common-model';
import { ViewRow } from '@hcworkspace/ecui/ui-common';
import {
EstimateItem,
EstimateItemGroupRow,
EstimateItemParentFooter,
} from '../../../data/EstimateItem';
import { EstimateViewRecManager } from '../../../data/EstimateViewRecManager';
import { TranslocoService } from '@jsverse/transloco';
import { ModifyCellsState, ModifyCellsOperation, ModifyCellsNotAllowedError, ModifyCellsWarning } from '@hcworkspace/ecui/shared/spreadsheet/feature';
import { Estimate } from '../../../data/Estimate';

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
      const vrm = this.viewState.viewRecManager as EstimateViewRecManager;
      const estimate = vrm.viewRecParent as Estimate;

      if (this.queryCommand(undefined, arg)) {
        const modifyCellsState = new ModifyCellsState();
        const fieldInfos = estimate.getFieldInfosByTypeId(EstimateItem.typeId);
        
        this.loadModifyCellsState(modifyCellsState, fieldInfos);
        
        modifyCellsState.operation = ModifyCellsOperation.Replace;

        modifyCellsState.modalAdapter = this.modalAdapter;
        
        this.modalAdapter.confirmClicked = (state) => {
          let calculateTotalsPage = this.processModifyOperation(state);
          this.modalAdapter.hide();

          if (calculateTotalsPage) {
            vrm.calculateTotalsPage();
          }
        };

        this.modalAdapter.cancelClicked = () => {
          this.modalAdapter.hide();
        };

        this.modalAdapter.init(modifyCellsState);
        this.modalAdapter.show();

        return true;
      }

      return false;
    }

    loadModifyCellsState(state: ModifyCellsState, fieldInfos: FieldInfo[]) {
      const cellCoordinates = this.viewState.getSelectedCellIndexes();
      let dataType: DataType;
      let previousDataType: DataType;
      let previousRowIndex: number;
      let previousFieldName: string;
      
      state.maxTextValueLength = 0;

      state.modifyCellsNotAllowedError = ModifyCellsNotAllowedError.None;

      // analyse the cells to make sure we will be able to operate on them
      for (let cellCoordinate of cellCoordinates) {
        const row = this.viewState.getRowAtIndex(cellCoordinate.rowIndex);

        if ( ! row || ! ViewRow.isDataItemRow(row) || cellCoordinate.colIndex >= this.viewState.columns.length) {
          continue;
        }

        if (row.dataItem instanceof EstimateItemParentFooter) {
          continue;
        }

        const columnInfo = this.viewState.columns[cellCoordinate.colIndex];

        if (row.dataItem instanceof EstimateItem) {
          if (EstimateItem.isWbsItemFieldName(columnInfo.fieldName) || columnInfo.fieldName === EstimateItem.nameof("formulaName")) {
            state.modifyCellsNotAllowedError = ModifyCellsNotAllowedError.DisallowedCells;
            state.notAllowedRowNumber = cellCoordinate.rowIndex + 1;
            state.notAllowedFieldName = columnInfo.fieldDisplayName;
            continue;
          }
        }  

        if (previousDataType !== undefined && previousDataType !== columnInfo.dataType) {
          state.modifyCellsNotAllowedError = ModifyCellsNotAllowedError.MixedDataTypes;
          state.notAllowedRowNumber = cellCoordinate.rowIndex + 1;
          state.notAllowedFieldName = columnInfo.fieldDisplayName;
          state.notAllowedRowNumber2 = previousRowIndex;
          state.notAllowedFieldName2 = previousFieldName;                        
          // no need to inspect further!
          break;
        }

        dataType = columnInfo.dataType;
        previousDataType = columnInfo.dataType;
        previousRowIndex = cellCoordinate.rowIndex + 1;
        previousFieldName = columnInfo.fieldDisplayName;          

        if (columnInfo.locked) {
          state.modifyCellsNotAllowedError = ModifyCellsNotAllowedError.LockedColumn;
          state.notAllowedRowNumber = cellCoordinate.rowIndex + 1;
          state.notAllowedFieldName = columnInfo.fieldDisplayName;          
          continue;
        }

        const fieldInfo = fieldInfos.firstOrDefault((fi) => fi.fieldName === columnInfo.fieldName);
        if (fieldInfo && fieldInfo.nonEditable || fieldInfo.readOnly) {
          state.modifyCellsNotAllowedError = ModifyCellsNotAllowedError.ReadonlyCells;
          state.notAllowedRowNumber = cellCoordinate.rowIndex + 1;
          state.notAllowedFieldName = columnInfo.fieldDisplayName;          
          continue;
        }

        if (columnInfo.dataType === DataType.String) {
          if (state.maxTextValueLength < fieldInfo.maxLengthOrValue) {
            state.maxTextValueLength = fieldInfo.maxLengthOrValue;
          }
        }

        const cellData = new ModifyCellsCellData(cellCoordinate.rowIndex, cellCoordinate.colIndex);
        cellData.dataType = columnInfo.dataType;
        cellData.fieldName = columnInfo.fieldName;
        cellData.value = this.viewState.getFieldValue(row.dataItem as object, cellData.fieldName);

        this.selectedCells.push(cellData);
      }
      
      state.notAllowed = state.modifyCellsNotAllowedError !== ModifyCellsNotAllowedError.None;

      if (state.notAllowed) {
        this.selectedCells = [];
      }

      state.operations = [];
      if ( ! state.notAllowed) {
        state.dataType = dataType;
        if (dataType === DataType.String) {
          state.operations = [ModifyCellsOperation.Replace, ModifyCellsOperation.PrefixText, ModifyCellsOperation.PostfixText];
        } else if (dataType === DataType.Number) {
          state.operations = [ModifyCellsOperation.Replace, ModifyCellsOperation.AddValue, ModifyCellsOperation.AddPercentage, ModifyCellsOperation.MultiplyBy];
        }
      }

      state.numberOfCells = this.selectedCells.length;
    }

    processModifyOperation(state: ModifyCellsState): boolean {
      let calculateTotalsPage = false;
      
      // this is where all the changes get applied to this.selectedCells

      return calculateTotalsPage;
    }

    showSnackbar(
      message: string,
      messageType = SnackbarEntryMessageType.Success,
      actionType = SnackbarEntryActionType.None
    ) {
      this.snackbarService.show('modify-cells', messageType, message, actionType);
    }    
  }