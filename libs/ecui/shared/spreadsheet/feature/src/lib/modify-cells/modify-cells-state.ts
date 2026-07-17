import { ModalAdapter, SearchProvider } from '@hcworkspace/ecui/ui-common';
import { DataType } from '@hcworkspace/ecui/utils-common-model';
import { ModifyCellsCellData } from './modify-cells-cell-data';

export enum ModifyCellsOperation {
  Replace = 'replace',
  AddValue = 'addValue',
  AddPercentage = 'addPercentage',
  MultiplyBy = 'multiplyBy',
  PrefixText = 'prefixText',
  PostfixText = 'postfixText',
}

export enum ModifyCellsNotAllowedError {
  None = 'none',
  MixedDataTypes1 = 'mixedDataTypes1',
  MixedDataTypes2 = 'mixedDataTypes2',
  MixedDataTypesUnit = 'mixedDataTypesUnit',
  DisallowedCell = 'disallowedCell',
  ReadonlyCell = 'readonlyCell',
  NonEditableCell = 'nonEditableCell',
  NoModifiableCells = 'noModifiableCells',
  LockedColumn = 'lockedColumn',
}

export class ModifyCellsState {
  modalAdapter: ModalAdapter;
  selectedCells: ModifyCellsCellData[] = [];
  operation = ModifyCellsOperation.Replace;
  operations: ModifyCellsOperation[] = [];
  value: string | number;
  skipEmptyCells = false;
  dataType: DataType;
  searchProvider: SearchProvider;
  maxLengthInputText = 0;
}
