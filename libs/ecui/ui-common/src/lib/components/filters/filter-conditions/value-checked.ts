import { ProvidedValue } from '@hcworkspace/ecui/utils-common';

export class ValueChecked {
  constructor(
    public checked: boolean,
    public filterValue?: ProvidedValue
  ) {
    if (this.filterValue === undefined) {
      this.filterValue = new ProvidedValue();
    }
  }
}
