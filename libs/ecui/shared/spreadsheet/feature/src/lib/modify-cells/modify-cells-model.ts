import { ModalAdapter } from '@hcworkspace/ecui/ui-common';
import { DataType } from '@hcworkspace/ecui/utils-common-model';

export enum ModifyCellsOperation {
  Replace = "replace",
  AddValue = "addValue",
  AddPercentage = "addPercentage",
  MultiplyBy = "multiplyBy",
  PrefixText = "prefixText",
  PostfixText = "postfixText"
}

export enum ModifyCellsNotAllowedError {
  None = "none",
  MixedDataTypes1 = "mixedDataTypes1",
  MixedDataTypes2 = "mixedDataTypes2",
  DisallowedCells = "disallowedCells",
  ReadonlyCells = "readonlyCells",
  LockedColumn = "lockedColumn"
}

export class ModifyCellsUtils {
  static getModifiedNumberValue(operation: ModifyCellsOperation, operationValue: number, oldValue: number): number | undefined {
    let newValue: number;

    switch (operation) {
      case ModifyCellsOperation.Replace:
        newValue = operationValue;
        break;

        case ModifyCellsOperation.AddValue:
        newValue = oldValue + operationValue;
        break;

      case ModifyCellsOperation.MultiplyBy:
        newValue = oldValue * operationValue;
        break;

      case ModifyCellsOperation.AddPercentage:
        newValue = oldValue + oldValue * operationValue / 100;
        break;
    }

    return newValue;
  }

  static getModifiedStringValue(operation: ModifyCellsOperation, operationValue: string, oldValue: string): string | undefined {
    let newValue: string;

    switch (operation) {
      case ModifyCellsOperation.Replace:
        newValue = operationValue;
        break;

        case ModifyCellsOperation.PrefixText:
        newValue = operationValue + oldValue;
        break;

      case ModifyCellsOperation.PostfixText:
        newValue = oldValue + operationValue;
        break;
    }

    return newValue;
  }
}

export class ModifyCellsCellData {
  rowIndex: number;
  columnIndex: number;

  fieldName: string;
  fieldDisplayName: string;
  dataType: DataType;
  value: string | number;
  maxLength: number;

  constructor(rowIndex : number, columnIndex : number) {
    this.rowIndex = rowIndex;
    this.columnIndex = columnIndex;
  }  
}

export class ModifyCellsConfirmResult {
  operation: ModifyCellsOperation; 
  operationValue: number | string;
  skipEmptyCells: boolean  
}

export class ModifyCellsState {
  modalAdapter: ModalAdapter;
  selectedCells: ModifyCellsCellData[] = []
  operation = ModifyCellsOperation.Replace;
  operations: ModifyCellsOperation[] = [];
  value: string | number;
  skipEmptyCells = false;  
  dataType: DataType;
  maxLengthInputText = 0;
}