import { FieldUtils } from '@hcworkspace/ecui/utils-common';
import { ISearchType, SearchProvider, SuggestionSelection } from './search-provider';

export class UnitSearchType implements ISearchType {
  constructor(
    public readonly namedValue: { code: string },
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
    return this.namedValue.code;
  }
}

export class UnitSearchProvider extends SearchProvider {
  private items = new Array<UnitSearchType>();

  get hasItems() {
    return this.items.length > 0;
  }

  setItems(value: Array<{ code: string }>) {
    this.items.clear();
    this.suggestions.clear();

    // Sort units (by unit:() here; may sort here by type/system
    value.sort((a, b) => FieldUtils.compareStrings(a.code, b.code));
    value.forEach((v) => {
      const nst = new UnitSearchType(v, v.code);
      this.items.push(nst);
      this.suggestions.push(nst);
    });
    // But don't sort here
  }

  findItem(name: string): UnitSearchType {
    return this.items.find((i) => i.toString().includes(name));
  }

  matchItem(name: string): UnitSearchType {
    // It returns the matched item
    return this.items.find((i) => i.toString() === name);
  }

  // Reload suggestions for showing them all
  reloadSuggestions(noSortNeeded: boolean = false) {
    this.suggestions.clear();
    this.items.forEach((item) => this.suggestions.push(item));
    // And there
  }

  get canEdit() {
    return true;
  }

  getSelectedValue(selected: SuggestionSelection): string {
    // It stores unit's code, not id
    // Can use aliases
    return (selected.suggestion as UnitSearchType).text;
  }

  getEnteredValue(entered: string): string {
    // const found = this.findItem(entered);
    const found = this.matchItem(entered);
    return found ? found.text : undefined;
  }

  suggest(input: string, id?: string): number {
    this.suggestions.clear();
    //if (input && input.length > 0)
    this.suggestImpl(input, id);
    return this.suggestions.length;
  }

  protected suggestImpl(input: string, id?: string) {
    if (!this.hasItems) {
      return;
    }

    input = FieldUtils.toLocaleLowerCase(input);
    for (let i = 0; i < this.items.length; i++) {
      if (!input || this.matchItemText(this.items[i], input)) {
        this.suggestions.push(this.items[i]);
      }
    }
  }

  matchItemText(item: UnitSearchType, input: string) {
    if (!item) {
      return false;
    }

    let text = item.toString();
    text = FieldUtils.toLocaleLowerCase(text);
    return text.includes(input);
  }
}
