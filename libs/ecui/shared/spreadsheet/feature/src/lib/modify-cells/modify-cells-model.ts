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
  MixedDataTypes = "mixedDataTypes",
  DisallowedCells = "disallowedCells",
  ReadonlyCells = "readonlyCells",
  LockedColumn = "lockedColumn"
}

export enum ModifyCellsWarning {
  None = "none",
  TextTooLong = "textTooLong",
}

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

export class ModifyCellsState {
  modalAdapter: ModalAdapter;
  selectedCells: ModifyCellsCellData[] = []
  operation = ModifyCellsOperation.Replace;
  operations: ModifyCellsOperation[] = [];
  value: string | number | boolean;
  skipEmptyCells = false;  
  dataType: DataType;
  maxTextValueLength: number;
  notAllowed: boolean;
  notAllowedRowNumber: number;
  notAllowedFieldName: string;
  notAllowedRowNumber2: number;
  notAllowedFieldName2: string;
  modifyCellsNotAllowedError: ModifyCellsNotAllowedError;
  modifyCellsWarning: ModifyCellsWarning;
}