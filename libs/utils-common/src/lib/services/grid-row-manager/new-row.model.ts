import { Guid } from "guid-typescript";
import { DxDataGridComponent } from "devextreme-angular";
import * as _ from 'lodash';

/**
 * Class used to handle internal state for the new row within the grid row manager service
 */
export class NewRowModel<T> {
  key: T;
  defaultData: T;
  isAutoEditRequired = true;
  columnInfo: {
    [columnIndex: number]: {
      /**
       * A required field is one that is specified as part of the defaultData with a null value whilst also having a required validator defined.
       **/
      isRequired: boolean;
      hasPassedRequiredValidation: boolean;
    }
  } = {};

  constructor(defaultData: T, private grid: DxDataGridComponent) {
    this.reset();
    this.defaultData = defaultData;
  }

  get rowIndex() {
    return this.grid.instance.getRowIndexByKey(this.key);
  }

  initalizeNewRow(addInEditMode: boolean): T {
    this.reset();

    this.isAutoEditRequired = addInEditMode;
    const item = _.cloneDeep(this.defaultData);
    item.id = Guid.create().toString(); // could we set a local id instead??
    item['inserted'] = true;
    this.key = item;

    return item;
  }

  reset() {
    this.key = undefined;
    this.isAutoEditRequired = true;
    for (const columnIndex in this.columnInfo) {
      if (this.columnInfo[columnIndex]){
        this.columnInfo[columnIndex].hasPassedRequiredValidation = false;
      }
    }
  }

  get areAllRequiredFieldsValid() {
    for (const columnIndex in this.columnInfo) {
      if (this.columnInfo[columnIndex].isRequired && !this.columnInfo[columnIndex].hasPassedRequiredValidation) {
        return false;
      }
    }
    return true;
  }
}