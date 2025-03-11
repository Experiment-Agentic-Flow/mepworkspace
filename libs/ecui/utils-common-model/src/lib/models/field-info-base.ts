import { DataType } from './models.model';

// minimum info on a field

export interface FieldInfoBase {
  fieldName: string;
  fieldDisplayName: string;
  dataType: DataType;
}
