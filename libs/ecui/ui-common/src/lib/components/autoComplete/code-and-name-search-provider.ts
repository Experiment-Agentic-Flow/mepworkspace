import { FieldUtils } from '@hcworkspace/ecui/utils-common';
import { NameSearchType } from './name-search-type';
import { ISearchType, SearchProvider, SuggestionSelection } from './search-provider';

export class CodeAndNameSearchType implements ISearchType {
  constructor(
    public readonly namedValue: { code: string; name: string },
    public readonly text: string
  ) {
    this.namedValue = namedValue;
  }

  toString(): string {
    return this.text;
  }

  getValue() {
    return this.namedValue.code;
  }

  getValueText() {
    return this.namedValue.code;
  }
}

export class CodeAndNameSearchProvider<T> extends SearchProvider {
  private items = new Array<CodeAndNameSearchType>();

  get hasItems() {
    return this.items.length > 0;
  }

  setItems(values: Array<{ code: string; name: string }>) {
    this.items.clear();
    this.suggestions.clear();

    values.sort(FieldUtils.compareCodeAndName);
    values.forEach((v) => {
      const nst = new CodeAndNameSearchType(v, v.code + ' ' + v.name);
      this.items.push(nst);
      this.suggestions.push(nst);
    });
  }

  findItem(codeOrName: string): CodeAndNameSearchType {
    return this.items.find((i) => i.toString().includes(codeOrName));
  }

  matchItem(codeAndName: string): CodeAndNameSearchType {
    // It returns the matched item
    return this.items.find((i) => i.toString() === codeAndName);
  }

  matchItemCode(code: string): CodeAndNameSearchType {
    // It returns the matched item
    return this.items.find((i) => i.namedValue.code === code);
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

  // getSelectedItem(selected: SuggestionSelection): T {
  //     return (selected.suggestion as NameSearchType<T>).getValue();
  // }

  getSelectedObject(selected: SuggestionSelection): any {
    return (selected.suggestion as NameSearchType<T>).namedValue;
  }

  getSelectedValue(selected: SuggestionSelection): string {
    return (selected.suggestion as CodeAndNameSearchType).namedValue.code;
  }

  getEnteredValue(entered: string): string {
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

  matchItemText(item: CodeAndNameSearchType, input: string) {
    if (!item) {
      return false;
    }

    let text = item.toString();
    text = FieldUtils.toLocaleLowerCase(text);
    return text.includes(input);
  }
}
