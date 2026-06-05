import { ColumnInfo } from '@hcworkspace/ecui/utils-common-model';

// maybe someday support copying a set of grid columns
export class SpreadsheetClipboardColumn {
  columnIndex: number;
  columnInfo: ColumnInfo;
  textValue: string;
}
