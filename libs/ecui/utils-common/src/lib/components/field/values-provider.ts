import { DataType } from '@hcworkspace/ecui/utils-common-model';

export class ValuesProvider {
  getValues: (fieldName: string, dataType: DataType) => ProvidedValue[];
  dataSetHasChanged: (rowsAdded: boolean, rowsDeleted: boolean, fieldChanged: boolean, fieldName: string) => void;
}

export class ProvidedValue {
  key: string;
  value: string | number | Date;
}