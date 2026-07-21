import { EventEmitter } from '@angular/core';
import { Observable } from 'rxjs';

export interface PlacesServiceClient {
  getPlaces(input: string): Observable<any>;
}

export interface ISearchType {
  toString(): string;
  getValue(): any;
  getValueText(): string;
}

export class SuggestionSelection {
  suggestion: ISearchType;
  sender: string;
}

export class SearchProvider {
  allItems = new Array<any>();

  suggestions = new Array<any>();

  // Event for suggestions suggested, empty or not
  suggested = new EventEmitter<string>();

  // Can a user edit suggestions?
  get canEdit() {
    return false;
  }

  // Get suggestions given an input and sender ID
  suggest(input: string, id?: string) {
    return 0;
  }

  reloadSuggestions(noSortNeeded: boolean = false) {
    if (this.allItems.length) {
      this.suggestions = [];
      this.allItems.forEach((i) => this.suggestions.push(i));
    }
  }

  protected suggestImpl(input: string, id?: string) {}

  getSelectedValue(selected: SuggestionSelection): string {
    return undefined;
  }

  getSelectedObject(selected: SuggestionSelection): object {
    return undefined;
  }

  getEnteredValue(entered: string): string {
    return undefined;
  }
}
