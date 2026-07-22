import { DataType } from '@hcworkspace/ecui/utils-common-model';
import { FieldUtils } from '@hcworkspace/ecui/utils-common';
import { SortCompareMode, SortInfo } from '@hcworkspace/ecui/utils-common-model';

export class SortingColumnHeadersLogic<T extends object> {
  private _rows: T[] | undefined;
  public sortInfos: SortInfo[];
  public comparer: (row1: T, row2: T, fieldName: string, dataType: DataType) => number;
  public dataTypeEnum = DataType; // this is a workaround for not allowing Enums in a template (https://stackoverflow.com/questions/59289095/use-of-enums-in-angular-8-html-template-for-ngif/59289239#59289239)

  constructor() {
    this._rows = undefined;
    this.sortInfos = [];
  }

  get rows(): T[] {
    return this._rows === undefined ? [] : this._rows;
  }

  set rows(r: T[]) {
    this._rows = r;
  }

  get rowsHaveBeenSet(): boolean {
    return this._rows !== undefined;
  }

  addSort(fieldName: string, dataType: DataType, descendingOptional?: boolean) {
    const foundElem = this.sortInfos.find((si) => si.fieldName === fieldName);
    const ix = this.sortInfos.indexOf(foundElem);
    if (ix === 0) {
      if (descendingOptional !== undefined) {
        this.sortInfos[0].descending = descendingOptional;
      } else {
        this.sortInfos[0].descending = !this.sortInfos[0].descending;
      }
    } else if (ix > 0) {
      let newDescending = this.sortInfos[ix].descending;
      if (descendingOptional !== undefined) {
        newDescending = descendingOptional;
      }

      this.sortInfos.removeAtIndex(ix);

      this.sortInfos.splice(0, 0, foundElem);
      foundElem.descending = newDescending;
    } else {
      const newDescending = descendingOptional === undefined ? false : descendingOptional;
      const sortInfo: SortInfo = {
        fieldName: fieldName,
        fieldDisplayName: fieldName,
        dataType: dataType,
        descending: newDescending,
        compareMode: SortCompareMode.Normal,
      };
      this.sortInfos.splice(0, 0, sortInfo);
    }

    this.sortRows();
  }

  sortRows() {
    if (this._rows) {
      this._rows.sort((elem1, elem2) => this.compareRows(elem1, elem2, this.sortInfos));
    }
  }

  private compareRows(elem1: T, elem2: T, sortInfos: SortInfo[]): number {
    let cmp = 0;

    if (this.comparer) {
      // let the call optionally specify a comparison routine
      for (let ix = 0; ix < sortInfos.length; ix++) {
        const fieldName = sortInfos[ix].fieldName;
        const dataType = sortInfos[ix].dataType;
        const descending = sortInfos[ix].descending;

        // can set a special comparer routine if the default does not meet you needs
        cmp = this.comparer(elem1, elem2, fieldName, dataType);
        if (cmp !== 0) {
          if (descending) {
            cmp = -cmp;
          }
          break;
        }
      }
    } else {
      // use TWINE standard comparer
      cmp = FieldUtils.compareFields(elem1, elem2, sortInfos);
    }

    return cmp;
  }
}
