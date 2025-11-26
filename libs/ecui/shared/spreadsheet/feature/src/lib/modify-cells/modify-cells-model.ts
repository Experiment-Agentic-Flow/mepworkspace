import { ModalAdapter, SearchProvider } from '@hcworkspace/ecui/ui-common';
import { DataType, FieldInfo } from '@hcworkspace/ecui/utils-common-model';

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
  MixedDataTypesUnit = "mixedDataTypesUnit",
  DisallowedCell = "disallowedCell",
  ReadonlyCell = "readonlyCell",
  NonEditableCell = "nonEditableCell",
  NoModifiableCells = "noModifiableCells",
  LockedColumn = "lockedColumn"
}
export class ModifyCellsCellData {
  rowIndex: number;
  columnIndex: number;

  fieldName: string;
  fieldDisplayName: string;
  dataType: DataType;
  value: string | number;
  maxLength: number;

  constructor(rowIndex : number, columnIndex : number, fieldInfo?: FieldInfo) {
    this.rowIndex = rowIndex;
    this.columnIndex = columnIndex;

    if (fieldInfo) {
      this.dataType = fieldInfo.dataType;
      this.fieldName = fieldInfo.fieldName;
      this.fieldDisplayName = fieldInfo.fieldDisplayName;
      if (fieldInfo.dataType === DataType.String) {
        this.maxLength = fieldInfo.maxLengthOrValue ?? 0; 
      }     
    }      
  }  
}

export class ModifyCellsConfirmResult {
  constructor( 
    public operation: ModifyCellsOperation,
    public operationValue: number | string,
    public skipEmptyCells: boolean) {
    }
}

export class ModifyCellsState {
  modalAdapter: ModalAdapter;
  selectedCells: ModifyCellsCellData[] = []
  operation = ModifyCellsOperation.Replace;
  operations: ModifyCellsOperation[] = [];
  value: string | number;
  skipEmptyCells = false;  
  dataType: DataType;
  searchProvider: SearchProvider
  maxLengthInputText = 0;
}