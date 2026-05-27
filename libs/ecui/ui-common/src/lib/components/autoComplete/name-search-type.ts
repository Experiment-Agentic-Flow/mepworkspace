import { ISearchType } from './search-provider';

// TName must have name and id props
export class NameSearchType<T> implements ISearchType {
  public readonly namedValue: T;

  constructor(namedValue: T) {
    this.namedValue = namedValue;
  }

  toString(): string {
    return Object.throwIfUndefined(this.namedValue["name"]);
  }

  getValue() {
    return this.namedValue;
  }

  getValueText() {
    return this.namedValue["name"];
  }
}
