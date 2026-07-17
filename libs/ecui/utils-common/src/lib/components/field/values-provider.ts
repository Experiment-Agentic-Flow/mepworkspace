import { DataType } from '@hcworkspace/ecui/utils-common-model';
import { ProvidedValue } from './provided-value';

export class ValuesProvider {
  getValues: (fieldName: string, dataType: DataType) => ProvidedValue[];
  dataSetHasChanged: (rowsAdded: boolean, rowsDeleted: boolean, fieldChanged: boolean, fieldName: string) => void;
}
