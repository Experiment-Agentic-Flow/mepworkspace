import { ColumnInfo } from '@hcworkspace/ecui/utils-common-model';

export class ColumnOperationData {
  constructor(
    public operation: string,
    public columnInfo: ColumnInfo,
    public columnIndex: number
  ) {}
}
