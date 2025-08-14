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

export class ModifyCellsState {
  modalAdapter: ModalAdapter;
  operation = ModifyCellsOperation.Replace;
  operations: ModifyCellsOperation[] = [];
  value: string | number | boolean;
  numberOfCells: number;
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