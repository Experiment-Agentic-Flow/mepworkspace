import { DataType } from '@hcworkspace/ecui/utils-common-model';

export class SpreadsheetClipboardCell {
  rowIndex: number;
  columnIndex: number;

  fieldName: string;
  dataType: DataType;

  // For cases where we are displaying data that does not actually match the underlying data, a COPY can store different displayed data and actual data.
  // For example, if we are displaying a string representation of a number (some sort of enum, for example, then) we can place the string
  // into `displayValue` and the number into `actualValue`.  When we paste, we can decide what is the appropriate thing to paste based on the
  // destination.  Most of the time these values will be the same.
  //displayValue: string | number | boolean | Date;
  //actualValue: string | number | boolean | Date;
  // Doing simple version for now
  value: string | number | boolean | Date | object;

  // For simple cells, `objectValue` will be unassigned.  For things like wbs columns, we want to be able to copy complex state - for example,
  // the full parentage of the cell.  So if the user copies a uniformat 3 code, and pastes it onto another uniformat 3
  // cell, we want to assign that source item's uniformat 3 (and 2 and 1) to the destination item.  We are not just copying
  // string data.
  objectValue: object;

  // this is for placing data on the OS clipboard as text
  textValue: string;

  constructor(rowIndex : number, columnIndex : number) {
    this.rowIndex = rowIndex;
    this.columnIndex = columnIndex;
  }
}
