import { DataType } from '@mescius/wijmo';

// minimum info on a field
export interface FieldInfoBase {
  fieldName: string;
  fieldDisplayName: string;
  dataType: DataType;
}
