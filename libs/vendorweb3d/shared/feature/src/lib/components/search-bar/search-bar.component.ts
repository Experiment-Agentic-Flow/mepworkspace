import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { debounceTime, distinctUntilChanged, filter, Subject, takeUntil } from 'rxjs';
import { Filters, FiltersState, SearchLoadTypes } from '@hcworkspace/vendorweb3d/search/model';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';

@Component({
  selector: 'mep-search-bar',
  templateUrl: './search-bar.component.html',
  styleUrl: './search-bar.component.scss',
  standalone: false,
})
export class SearchBarComponent implements OnInit, OnDestroy {
  @Input() showBigSearchBar?: boolean = false;
  @Input() searchQuery?: string = '';
  @Input() placeHolder?: string = 'Search';
  @Input() filters?: Filters;
  @Input() filtersState?: FiltersState;

  @Input()
  set productSuggestions(value: string[]) {
    if (value && value.length) {
      this.suggestions = [...value];
      this.showSuggestions = true;
    }
  }

  @Output() startSearch = new EventEmitter<string>();
  @Output() suggestionSelected = new EventEmitter<{ suggestion: string, filters: Filters, filtersState: FiltersState }>();
  @Output() findProductSuggestions = new EventEmitter<string>();
 
  showSuggestions = false;
  suggestions: string[] = [];
  searchInput$ = new Subject<string>();

  private unsubscribe$ = new Subject<void>();

  constructor(
    private searchFacade: Vendorweb3dSearchFacade,
  ) {}

  ngOnInit(): void {
    this.showSuggestions = false;
    
    if(!this.filters && !this.filtersState) {
      // this is the only way to get filters by calling loadProducts(), it will return the first page 
      // with one item and the filters collection
      this.searchFacade.loadProducts(SearchLoadTypes.New, '', 1, 1);
      this.subscribeToFilters();
    }

    this.searchInput$
      .pipe(
        debounceTime(300),
        distinctUntilChanged(),
        filter(userInput => userInput.length >= 3),
        takeUntil(this.unsubscribe$)
      )
      .subscribe(userInput => {
        this.findSuggestionsProcess(userInput);
      });
  } 

  subscribeToFilters(): void {
    this.searchFacade.filtersState$.pipe(takeUntil(this.unsubscribe$)).subscribe((filtersState) => {
      this.filtersState = filtersState;
    });

    this.searchFacade.filtersData$.pipe(takeUntil(this.unsubscribe$)).subscribe((filtersData) => {
      this.filters = filtersData;
    });
  }

  runSearch() {
    this.startSearch.emit(this.searchQuery);
  }

  clearSearch() {
    this.searchQuery = '';
    this.suggestions = [];
    this.showSuggestions = false;
    this.startSearch.emit(this.searchQuery);
  }

  onSuggestionSelected(suggestion: string) {
    this.showSuggestions = false;

    if(this.suggestions.includes(suggestion)) {
      this.searchQuery = '';
    } 

    this.suggestionSelected.emit({
      suggestion,
      filters: this.filters,
      filtersState: this.filtersState
    });
  }

  onSearchQueryChange(userInput: string): void {
    this.searchInput$.next(userInput);

    if (userInput.length < 3) {
      this.suggestions = [];
    }
  }

  findSuggestionsProcess(userInput: string): void {
    this.showSuggestions = true;
    this.suggestions = [];

    // clean up user input: keep only alphanumeric characters, hyphens, underscores, and hashes
    userInput = this.sanitizeUserInput(userInput);

    Object.entries(this.filters ?? {}).forEach(([category, subFilters]) => {
      if (Array.isArray(subFilters)) {
        subFilters.forEach(item => {
          if (
            (item.name && item.name.toLowerCase().startsWith(userInput.toLowerCase())) ||
            (item.value && item.value.toLowerCase().startsWith(userInput.toLowerCase()))
          ) {
            const displayCategory = category.charAt(0).toUpperCase() + category.slice(1);
            this.suggestions.push(`${item.name} (${displayCategory})`);
          }
        });
      }
    });

    // sort result alphabetically and limit to 5 suggestions
    this.suggestions = this.suggestions.sort((a, b) => a.localeCompare(b)).slice(0, 5);

    if(!this.suggestions.length) {
      // find suggestions in product if there are no filters available
      this.findProductSuggestions.emit(userInput);
    }
  }

  sanitizeUserInput(input: string): string {
    return input.trim().replace(/[^a-zA-Z0-9#\-_ ]/g, '');
  }

  getSuggestionPrefix(suggestion: string): string {
    const idx = suggestion.indexOf('(');
    return idx > -1 ? suggestion.slice(0, idx).trim() : suggestion;
  }

  getSuggestionSuffix(suggestion: string): string {
    const idx = suggestion.indexOf('(');
    return idx > -1 ? ' ' + suggestion.slice(idx) : '';
  }

  ngOnDestroy(): void {
    this.suggestions = [];
    this.showSuggestions = false;
    this.unsubscribe$.next();
  }
}

