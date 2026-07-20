import { FieldUtils } from '@hcworkspace/ecui/utils-common';
import { NameSearchType } from './name-search-type';
import { SearchProvider, SuggestionSelection } from './search-provider';

export class NameSearchProvider<T> extends SearchProvider {
  private items = new Array<NameSearchType<T>>();

  get hasItems() {
    return this.items.length > 0;
  }

  setItems(value: Array<T>, noSortNeeded: boolean = false) {
    this.items.clear();
    this.suggestions.clear();

    value.forEach((v) => {
      const nst = new NameSearchType(v);
      this.items.push(nst);
      this.suggestions.push(nst);
    });

    if (!noSortNeeded) {
      this.sortSuggestions();
    }
  }

  matchItem(name: string): NameSearchType<T> {
    if (!this.items) {
      return undefined;
    }

    // It returns the matched item
    let text = name.toString().trim().trimExtraSpaces();
    let match = this.items.find((i) => i.toString().trim().trimExtraSpaces() === text);
    return match;
  }

  getEnteredValue(entered: string): string {
    // const found = this.findItem(entered);
    const found = this.matchItem(entered);
    return found ? found.toString() : undefined;
  }

  getEnteredId(entered: string): string {
    const found = this.matchItem(entered);
    // return the id
    return found ? found.getValue()['id'] : undefined;
  }

  getSelectedValue(selected: SuggestionSelection): string {
    return (selected.suggestion as NameSearchType<T>).toString();
  }

  getSelectedItem(selected: SuggestionSelection): T {
    return (selected.suggestion as NameSearchType<T>).getValue();
  }

  getSelectedObject(selected: SuggestionSelection): any {
    // return the formula
    return (selected.suggestion as NameSearchType<T>).namedValue;
  }

  addItem(entry: T) {
    this.items.push(new NameSearchType(entry));
  }

  findItem(name: string): NameSearchType<T> {
    const lower = FieldUtils.toLocaleLowerCase(name);
    return this.items.find((i) => FieldUtils.sameLocaleLowerCase(i.toString(), lower));
  }

  // Reload suggestions for showing them all
  reloadSuggestions(noSortNeeded: boolean = false) {
    this.suggestions.clear();
    this.items.forEach((item) => this.suggestions.push(item));
    if (!noSortNeeded) {
      this.sortSuggestions();
    }
  }

  get canEdit() {
    return true;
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

    const lowerInput = FieldUtils.toLocaleLowerCase(input);
    for (let i = 0; i < this.items.length; i++) {
      const lowerName = FieldUtils.toLocaleLowerCase(this.items[i].toString());
      // TODO: Hilite matching chars
      if (!lowerInput || lowerName.indexOf(lowerInput) > -1) {
        this.suggestions.push(this.items[i]);
      }
    }

    this.sortSuggestions();
  }

  private sortSuggestions() {
    this.suggestions.sort((a, b) => FieldUtils.compareStrings(a.toString, b.toString));
  }
}
