/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Observable } from 'rxjs';
import { first } from 'rxjs/operators';
import { SearchFilter } from '../model/search-filter';
import { SuggestionGroup } from '../model/suggestion';

@Component({
  selector: 'mep-search-bar',
  templateUrl: './search-bar.component.html',
  styleUrls: ['./search-bar.component.scss'],
})
export class SearchBarComponent {
  @Input() hideSearchButton: boolean;
  @Input() searchOnType: boolean = true;
  @Input() isDisabled: boolean;
  @Input() letterCountForSearch: number;
  @Input() set searchFilters(value: SearchFilter[]) {
    value.forEach((filter, index) => {
      this.filters.push({ ...filter, id: index.toString() });
    });
  }
  @Input() getSuggestionsFunction: (searchValue: string, searchItems: SearchFilter[]) => Observable<SuggestionGroup[]>;
  @Output() selectedValue: EventEmitter<{ callFunction: (string: string) => void; value: string }> = new EventEmitter<{
    callFunction: (string: string) => void;
    value: string;
  }>();

  filters: SearchFilter[] = [];
  inputValue: string = '';
  suggestionsGroups: SuggestionGroup[] = undefined;
  showLoadingScreen: boolean;

  constructor() {}

  /**
   * Event trigger on every change of the input
   * @param event
   */
  onValueChange(event: any) {
    this.suggestionsGroups = undefined;
    this.inputValue = event;
    if (this.inputValue.length < this.letterCountForSearch || this.searchOnType == false || !event) {
      this.showLoadingScreen = false;
      return;
    }
    this.showLoadingScreen = true;
    setTimeout(
      (value: string) => {
        if (this.inputValue === value) {
          this.getSuggestions(value);
        }
      },
      500,
      event
    );
  }

  /**
   * Get all suggestions groups
   * @param searchValue
   */
  getSuggestions(searchValue: string) {
    this.getSuggestionsFunction(searchValue, this.filters)
      .pipe(first())
      .subscribe((data) => {
        if (this.inputValue !== searchValue) {
          return;
        }
        data.forEach((group) => {
          group.values.forEach(
            (suggestion) => (suggestion.displayValue = this.boldEverythingButValue(searchValue, suggestion.value))
          );
        });
        this.suggestionsGroups = data;
        this.showLoadingScreen = false;
      });
  }

  /**
   * Event trigger when selecting option from a filter
   * @param event
   */
  onSelectFilter(event: SearchFilter) {
    this.filters.find((filter) => filter.id === event.id).selectedValue = event.selectedValue;
    this.onValueChange(this.inputValue);
  }

  /**
   * Select an option from the suggestions
   * @param property
   * @param value
   */
  selectOption(callFunction: any, value: string) {
    this.inputValue = value;
    this.suggestionsGroups = undefined;
    this.selectedValue.emit({ callFunction, value });
  }

  /**
   * Bold the word but not the string value found in the word
   * @param value
   * @param toBoldValue
   * @returns
   */
  boldEverythingButValue(value: string, toBoldValue: string): string {
    const boldOpenTag = '<strong>';
    const boldCloseTag = '</strong>';
    let result = '';
    const index = toBoldValue.toLocaleLowerCase().indexOf(value.toLocaleLowerCase());
    if (index >= 0) {
      if (index > 0) {
        result = `${boldOpenTag}${toBoldValue.substring(0, index)}${boldCloseTag}`;
      }
      result += toBoldValue.substring(index, index + value.length);
      result += this.boldEverythingButValue(value, toBoldValue.substring(index + value.length));
    } else if (toBoldValue.length) {
      result += `${boldOpenTag}${toBoldValue}${boldCloseTag}`;
    }
    return result;
  }
}
