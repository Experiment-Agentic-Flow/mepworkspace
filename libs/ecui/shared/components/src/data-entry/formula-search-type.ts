import { ISearchType } from '@hcworkspace/ecui/ui-common';

export class FormulaSearchType implements ISearchType {
  constructor(
    public readonly namedValue: { id: string; name: string },
    public readonly text: string
  ) {
    this.namedValue = namedValue;
  }

  toString(): string {
    return this.text;
  }

  getValue() {
    return this.namedValue;
  }

  getValueText() {
    return this.namedValue.name;
  }
}
