import { DataType } from '@hcworkspace/ecui/utils-common-model';

export class GroupOverride {
  constructor(
    public fieldNameOfColumn: string,
    public dataType: DataType,
    public overrideFieldName: string
  ) {}
}
