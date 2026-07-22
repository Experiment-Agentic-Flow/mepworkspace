import { FieldUtils, FormatParse } from '@hcworkspace/ecui/utils-common';
import { ISearchType, SearchProvider, SuggestionSelection } from './search-provider';

export class CodeNumberAndNameSearchType implements ISearchType {
  constructor(
    public readonly namedValue: { code: number; order: number; name: string },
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
    return FormatParse.getFormattedNumberText(this.namedValue.code, 'V8:Z+');
  }
}

export class CodeNumberAndNameSearchProvider<T> extends SearchProvider {
  private formatForCodeNumber = 'V8:Z+';
  private items = new Array<CodeNumberAndNameSearchType>();

  formatCodeAndName(code: number, name: string) {
    let codeText = FormatParse.getFormattedNumberText(code, this.formatForCodeNumber);
    return codeText + '\t' + name;
  }

  get hasItems() {
    return this.items.length > 0;
  }

  setItems(values: Array<{ code: number; order: number; name: string }>) {
    this.items.clear();
    this.suggestions.clear();

    const sortedValues = [...values].sort((cn1: { order: number }, cn2: { order: number }) => {
      return cn1.order - cn2.order;
    });

    sortedValues.forEach((v) => {
      const nst = new CodeNumberAndNameSearchType(v, this.formatCodeAndName(v.code, v.name));
      this.items.push(nst);
      this.suggestions.push(nst);
    });
  }

  findItem(codeOrName: string): CodeNumberAndNameSearchType {
    return this.items.find((i) => i.toString().includes(codeOrName));
  }

  matchItem(codeNumberAndName: string): CodeNumberAndNameSearchType {
    // It returns the matched item
    return this.items.find((i) => i.toString() === codeNumberAndName);
  }

  matchItemCode(code: number): CodeNumberAndNameSearchType {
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

  getSelectedObject(selected: SuggestionSelection): { code: number; order: number; name: string } {
    return (selected.suggestion as CodeNumberAndNameSearchType).namedValue;
  }

  getSelectedValue(selected: SuggestionSelection): string {
    return FormatParse.getFormattedNumberText(
      (selected.suggestion as CodeNumberAndNameSearchType).namedValue.code,
      this.formatForCodeNumber
    );
  }

  getEnteredValue(entered: string): string {
    let found = this.matchItem(entered);
    if (!found) {
      const code = FormatParse.parseFloatFromFormat(entered, this.formatForCodeNumber);
      found = this.matchItemCode(code);
    }

    return found ? found.text : undefined;
  }

  suggest(input: string, id?: string): number {
    this.suggestions.clear();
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

  matchItemText(item: CodeNumberAndNameSearchType, input: string) {
    if (!item) {
      return false;
    }

    let text = item.toString();
    text = FieldUtils.toLocaleLowerCase(text);
    return text.includes(input);
  }
}
