import { ISearchType } from './search-provider';

// String type search for location from Google Places/etc.
export class PlaceSearchType implements ISearchType {
  private readonly name: string;

  constructor(name: string) {
    this.name = name;
  }

  toString(): string {
    return this.name;
  }

  getValue() {
    return this.name;
  }

  getValueText() {
    return this.name;
  }
}
