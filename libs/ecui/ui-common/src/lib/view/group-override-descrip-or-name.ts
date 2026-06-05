import { DataType } from '@hcworkspace/ecui/utils-common-model';

export class GroupOverrideDescripOrName {
  display: string; // curlykeys string
  displayUnassigned: string; // curlykeys string
  fieldNameTestUnassigned: string;
  truthyValueMeansUnassigned: boolean;
  dataTypeMap: { [fieldName: string]: DataType };

  constructor(
    public fieldNameOfColumn: string,
    public dataType: DataType,
    display: string,
    displayUnassigned: string,
    fieldNameTestUnassigned: string,
    truthyValueMeansUnassigned?: boolean,
    dataTypeMap?: { [fieldName: string]: DataType }
  ) {
    this.display = display;
    this.displayUnassigned = displayUnassigned;
    this.fieldNameTestUnassigned = fieldNameTestUnassigned;
    this.truthyValueMeansUnassigned = truthyValueMeansUnassigned != true; // in case we get an undefined input, ensure it is boolean
    this.dataTypeMap = dataTypeMap;
  }
}
