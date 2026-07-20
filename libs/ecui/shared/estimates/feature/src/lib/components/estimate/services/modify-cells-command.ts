import {
  ViewState,
  ModalAdapter,
  CommandState,
  ViewInfoKeys,
  BaseModalData,
  UnitSearchProvider,
} from '@hcworkspace/ecui/ui-common';
import { FieldPath, UndoRedoStack } from '@hcworkspace/ecui/utils-common';
import { ChangeMethod, DataType, ChangeType, FieldInfo } from '@hcworkspace/ecui/utils-common-model';
import { ViewRow } from '@hcworkspace/ecui/ui-common';
import { EstimateItem, EstimateItemParentFooter } from '../../../data/estimate-item';
import { EstimateViewRecManager } from '../../../data/EstimateViewRecManager';
import { TranslocoService } from '@jsverse/transloco';
import {
  ModifyCellsState,
  ModifyCellsOperation,
  ModifyCellsNotAllowedError,
  ModifyCellsCellData,
  ModifyCellsUtils,
  ModifyCellsConfirmResult,
} from '@hcworkspace/ecui/shared/spreadsheet/feature';
import { Estimate } from '../../../data/estimate';
import { ModalAdapterIds } from '../modal-adapter-ids';
import { CostItem } from '../../../data/cost-item';
import { UnitRepository, UnitWithCode } from '@hcworkspace/ecui/shared/units/data-access';

export class ModifyCellsCommand {
  // remember the settings during the session
  defaultOperationForNumbers = ModifyCellsOperation.Replace;
  defaultOperationForStrings = ModifyCellsOperation.Replace;
  defaultSkipEmptyCells = false;

  notAllowed: boolean;
  notAllowedRowNumber: number;
  notAllowedFieldName: string;
  notAllowedRowNumber2: number;
  notAllowedFieldName2: string;
  notAllowedError: ModifyCellsNotAllowedError;

  modifyCellsState: ModifyCellsState;
  modifyCellsModalAdapter: ModalAdapter;
  errorMessageModalAdapter: ModalAdapter;

  constructor(
    public viewState: ViewState,
    public undoRedoStack: UndoRedoStack,
    public unitRepository: UnitRepository,
    public translation: TranslocoService,
    modalAdapters: ModalAdapter[]
  ) {
    this.modifyCellsModalAdapter = modalAdapters.find((ma) => ma.id === ModalAdapterIds.ModifyCells);
    this.errorMessageModalAdapter = modalAdapters.find((ma) => ma.id === ModalAdapterIds.SimpleModal);
  }

  public queryCommand(state: CommandState, arg?: any): boolean {
    const selection = this.viewState.getSelection();
    const viewInfo = this.viewState.getViewInfo();
    const isEstimateItems = !(
      viewInfo.key === ViewInfoKeys.TotalsPage ||
      viewInfo.key === ViewInfoKeys.TotalsPageLedger ||
      viewInfo.key === ViewInfoKeys.WbsItems
    );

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
    if (!this.queryCommand(undefined, arg)) {
      return false;
    }

    const vrm = this.viewState.viewRecManager as EstimateViewRecManager;
    const estimate = vrm.viewRecParent as Estimate;
    const fieldInfos = estimate.getFieldInfosByTypeId(EstimateItem.typeId);

    this.modifyCellsState = new ModifyCellsState();
    this.modifyCellsState.modalAdapter = this.modifyCellsModalAdapter;

    this.unitRepository.getUnits().subscribe((units) => {
      this.loadModifyCellsState(this.modifyCellsState, fieldInfos, units);

      if (this.notAllowed) {
        this.showCantModifyModal();
      } else {
        this.showModifyModal();
      }
    });

    return true;
  }

  showModifyModal() {
    this.modifyCellsState.skipEmptyCells = this.defaultSkipEmptyCells;

    this.modifyCellsState.operation = ModifyCellsOperation.Replace;
    if (this.modifyCellsState.dataType === DataType.String) {
      this.modifyCellsState.operation = this.defaultOperationForStrings;
    } else if (this.modifyCellsState.dataType === DataType.Number) {
      this.modifyCellsState.operation = this.defaultOperationForNumbers;
    }

    this.modifyCellsModalAdapter.confirmClicked = (result: ModifyCellsConfirmResult) => {
      if (this.modifyCellsState.dataType === DataType.String) {
        this.defaultOperationForStrings = result.operation;
      } else if (this.modifyCellsState.dataType === DataType.Number) {
        this.defaultOperationForNumbers = result.operation;
      }

      this.defaultSkipEmptyCells = result.skipEmptyCells;

      this.processModifyOperation(
        this.modifyCellsState.selectedCells,
        this.modifyCellsState.dataType,
        result.operation,
        result.operationValue,
        result.skipEmptyCells
      );
      this.modifyCellsModalAdapter.hide();
      this.modifyCellsState = new ModifyCellsState();
    };

    this.modifyCellsModalAdapter.cancelClicked = () => {
      this.modifyCellsModalAdapter.hide();
      this.modifyCellsState = new ModifyCellsState();
    };

    this.modifyCellsModalAdapter.init(this.modifyCellsState);
    this.modifyCellsModalAdapter.show();
  }

  showCantModifyModal() {
    const data = new BaseModalData();
    data.modalClass = 'modal-lg';
    data.width = '560px';

    const messageArgs = {
      rowNumber: this.notAllowedRowNumber,
      fieldName: this.notAllowedFieldName,
      rowNumber2: this.notAllowedRowNumber2,
      fieldName2: this.notAllowedFieldName2,
    };

    data.title = this.translation.translate('spreadsheet.modifyCells.messages.notAllowedTitle');
    data.paragraphs = [
      this.translation.translate('spreadsheet.modifyCells.messages.notAllowedForSelectedCells'),
      this.translation.translate('spreadsheet.modifyCells.messages.' + this.notAllowedError, messageArgs),
    ];

    data.okText = this.translation.translate('ok');

    this.errorMessageModalAdapter.init(data);
    this.errorMessageModalAdapter.show();
  }

  getSortedCellCoordinates(): { rowIndex: number; colIndex: number }[] {
    const cellCoordinates = this.viewState.getSelectedCellIndexes();

    cellCoordinates.sort((cell1, cell2) => {
      let cmp = cell1.rowIndex - cell2.rowIndex;
      if (cmp === 0) {
        cmp = cell1.colIndex - cell2.colIndex;
      }

      return cmp;
    });

    return cellCoordinates;
  }

  isUnitFieldInfo(fieldInfo: FieldInfo): boolean {
    if (fieldInfo.fieldName === EstimateItem.nameof('takeoffUnit')) {
      return true;
    }

    if (EstimateItem.isCostItemFieldName(fieldInfo.fieldName, CostItem.nameof('unit'))) {
      return true;
    }

    return false;
  }

  loadModifyCellsState(modifyCellsState: ModifyCellsState, fieldInfos: FieldInfo[], units: UnitWithCode[]) {
    const cellCoordinates = this.getSortedCellCoordinates();
    let dataType: DataType;
    let previousDataType: DataType;
    let previousRowIndex: number;
    let previousFieldName: string;
    let previousFieldIsUnit: boolean;
    let modifyingUnits = false;

    this.notAllowedError = ModifyCellsNotAllowedError.None;

    modifyCellsState.selectedCells = [];

    // analyse the cells to make sure we will be able to operate on them
    for (let cellCoordinate of cellCoordinates) {
      const row = this.viewState.getRowAtIndex(cellCoordinate.rowIndex);

      if (!row || !ViewRow.isDataItemRow(row) || cellCoordinate.colIndex >= this.viewState.columns.length) {
        continue;
      }

      if (row.dataItem instanceof EstimateItemParentFooter) {
        continue;
      }

      const columnInfo = this.viewState.columns[cellCoordinate.colIndex];

      this.notAllowedRowNumber = cellCoordinate.rowIndex + 1;
      this.notAllowedFieldName = columnInfo.fieldDisplayName;

      // some fields we know are trouble
      if (row.dataItem instanceof EstimateItem) {
        if (
          EstimateItem.isWbsItemFieldName(columnInfo.fieldName) ||
          columnInfo.fieldName === EstimateItem.nameof('formulaName')
        ) {
          this.notAllowedError = ModifyCellsNotAllowedError.DisallowedCell;
          break;
        }
      }

      // cannot mix text and number
      if (previousDataType !== undefined && previousDataType !== columnInfo.dataType) {
        this.notAllowedError =
          previousDataType === DataType.Number
            ? ModifyCellsNotAllowedError.MixedDataTypes1
            : ModifyCellsNotAllowedError.MixedDataTypes2;
        this.notAllowedRowNumber2 = previousRowIndex + 1;
        this.notAllowedFieldName2 = previousFieldName;
        // no need to inspect further!
        break;
      }

      const isUnit = this.isUnitFieldInfo(columnInfo);
      if (isUnit) {
        modifyingUnits = true;
      }

      // cannot mix unit and non-unit
      if (previousFieldIsUnit !== undefined && previousFieldIsUnit != isUnit) {
        this.notAllowedError = ModifyCellsNotAllowedError.MixedDataTypesUnit;
        if (isUnit) {
          this.notAllowedRowNumber2 = previousRowIndex + 1;
          this.notAllowedFieldName2 = previousFieldName;
        } else {
          this.notAllowedRowNumber = previousRowIndex + 1;
          this.notAllowedFieldName = previousFieldName;
          this.notAllowedRowNumber2 = cellCoordinate.rowIndex + 1;
          this.notAllowedFieldName2 = columnInfo.fieldDisplayName;
        }
        // no need to inspect further!
        break;
      }

      dataType = columnInfo.dataType;
      previousRowIndex = cellCoordinate.rowIndex;
      previousDataType = columnInfo.dataType;
      previousFieldName = columnInfo.fieldDisplayName;
      previousFieldIsUnit = isUnit;

      // columns can optionally be locked in a view to prevent edits, even if the field is normally editable
      if (columnInfo.locked) {
        this.notAllowedError = ModifyCellsNotAllowedError.LockedColumn;
        break;
      }

      // some fields are not editable at all or can be put into readonly state
      const fieldInfo = fieldInfos.find((fi) => fi.fieldName === columnInfo.fieldName);
      if (fieldInfo && (fieldInfo.nonEditable || fieldInfo.readOnly)) {
        this.notAllowedError = fieldInfo.nonEditable
          ? ModifyCellsNotAllowedError.NonEditableCell
          : ModifyCellsNotAllowedError.ReadonlyCell;
        break;
      }

      if (!this.viewState.fieldChangeAllowed(row.dataItem as object, fieldInfo.fieldName, ChangeMethod.CellModify)) {
        continue;
      }

      // OK, we have a cell that the user can modify
      const cellData = new ModifyCellsCellData(cellCoordinate.rowIndex, cellCoordinate.colIndex, fieldInfo);
      if (fieldInfo.dataType === DataType.String) {
        if (modifyCellsState.maxLengthInputText < cellData.maxLength) {
          modifyCellsState.maxLengthInputText = cellData.maxLength;
        }
      }

      cellData.value = this.viewState.getFieldValue(row.dataItem as object, cellData.fieldName);

      modifyCellsState.selectedCells.push(cellData);
    }

    if (modifyCellsState.selectedCells.length == 0) {
      this.notAllowedError = ModifyCellsNotAllowedError.NoModifiableCells;
    }

    this.notAllowed = this.notAllowedError !== ModifyCellsNotAllowedError.None;

    if (this.notAllowed) {
      modifyCellsState.selectedCells = [];
    }

    modifyCellsState.operations = [];
    if (!this.notAllowed) {
      if (modifyingUnits) {
        const unitSearchProvider = new UnitSearchProvider();
        unitSearchProvider.setItems(units);
        modifyCellsState.searchProvider = unitSearchProvider;
      }

      modifyCellsState.dataType = dataType;
      if (modifyingUnits) {
        modifyCellsState.operations = [ModifyCellsOperation.Replace];
      } else if (dataType === DataType.String) {
        modifyCellsState.operations = [
          ModifyCellsOperation.Replace,
          ModifyCellsOperation.PrefixText,
          ModifyCellsOperation.PostfixText,
        ];
      } else if (dataType === DataType.Number) {
        modifyCellsState.operations = [
          ModifyCellsOperation.Replace,
          ModifyCellsOperation.AddValue,
          ModifyCellsOperation.AddPercentage,
          ModifyCellsOperation.MultiplyBy,
        ];
      }
    }
  }

  processModifyOperation(
    selectedCells: ModifyCellsCellData[],
    dataType: DataType,
    operation: ModifyCellsOperation,
    operationValue: string | number,
    skipEmptyCells: boolean
  ) {
    const vrm = this.viewState.viewRecManager as EstimateViewRecManager;

    try {
      vrm.batchChangeBegin(ChangeType.Update, ChangeMethod.CellModify);

      if (dataType === DataType.String) {
        if (typeof operationValue !== 'string') {
          operationValue = '';
        }

        this.applyModifyStringOperation(selectedCells, operation, operationValue, skipEmptyCells);
      } else if (dataType === DataType.Number) {
        if (typeof operationValue !== 'number') {
          operationValue = 0;
        }

        this.applyModifyNumberOperation(selectedCells, operation, operationValue, skipEmptyCells);
      }
    } finally {
      vrm.batchChangeEnd(ChangeType.Update, ChangeMethod.CellModify);
    }
  }

  applyModifyNumberOperation(
    selectedCells: ModifyCellsCellData[],
    operation: ModifyCellsOperation,
    operationValue: number,
    skipEmptyCells: boolean
  ) {
    for (const cell of selectedCells) {
      const oldValue = typeof cell.value === 'number' ? cell.value : 0;

      if (skipEmptyCells && !oldValue) {
        continue;
      }

      const newValue = ModifyCellsUtils.getModifiedNumberValue(operation, operationValue, oldValue);

      if (newValue != undefined && oldValue != newValue) {
        const row = this.viewState.getRowAtIndex(cell.rowIndex);
        if (ViewRow.isDataItemRow(row)) {
          this.viewState.applyUserChange(row.dataItem, cell.fieldName, newValue, ChangeMethod.CellModify);
        }
      }
    }
  }

  applyModifyStringOperation(
    selectedCells: ModifyCellsCellData[],
    operation: ModifyCellsOperation,
    operationValue: string,
    skipEmptyCells: boolean
  ) {
    for (const cell of selectedCells) {
      const oldValue = typeof cell.value === 'string' ? cell.value : '';

      if (skipEmptyCells && !oldValue) {
        continue;
      }

      const newValue = ModifyCellsUtils.getModifiedStringValue(operation, operationValue, oldValue);

      if (newValue != undefined && oldValue != newValue) {
        const row = this.viewState.getRowAtIndex(cell.rowIndex);
        if (ViewRow.isDataItemRow(row)) {
          this.viewState.applyUserChange(row.dataItem, cell.fieldName, newValue, ChangeMethod.CellModify);
        }
      }
    }
  }
}
