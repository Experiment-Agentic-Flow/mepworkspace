import { DataType, FieldInfo } from '@hcworkspace/ecui/utils-common-model';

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
