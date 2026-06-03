import {
  FieldUtils,
  FieldValueGetter,
} from '@hcworkspace/ecui/utils-common';
import { DataType } from '@hcworkspace/ecui/utils-common-model';
import { ViewRec } from './view-rec.interface';

export class GrandTotalRowInfo {
  showGrandTotal: boolean;
  showAsFirstRow: boolean;
  displayInColumn: string;
  displayAs: string;
  displayAsIsCurlyKeys: boolean;

  constructor(
    showGrandTotal: boolean,
    displayInColumn: string,
    displayAs: string,
    displayAsIsCurlyKeys: boolean = false,
    showAsFirstRow: boolean = false
  ) {
    this.showGrandTotal = showGrandTotal;
    this.displayInColumn = displayInColumn;
    this.displayAs = displayAs;
    this.displayAsIsCurlyKeys = displayAsIsCurlyKeys;
    this.showAsFirstRow = showAsFirstRow;
  }

  // Dan: Please revise logic due to issues below:
  // 1. Why does it use displayAs twice?
  // 2. The 1st use leave undefined/null to 2nd, causing bug to resolveFieldNameCurlyKeys
  getRowText(viewRec: ViewRec, valueGetter: FieldValueGetter): string {
    if (this.displayAs) {
      return "Grand Total";
    } // TODO pull from preferences?

    if (this.displayAsIsCurlyKeys) {
      return FieldUtils.resolveFieldNameCurlyKeys(viewRec, valueGetter, this.displayAs, DataType.String).toString();
    }

    return this.displayAs;
  }
}
