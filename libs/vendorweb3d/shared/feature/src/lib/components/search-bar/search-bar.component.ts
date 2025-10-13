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
    } else {
      this.showSuggestions = false;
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
    this.searchQuery = suggestion;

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

    // find duplicated names from different filters
    const nameCount = new Map<string, number>();
    Object.values(this.filters ?? {}).forEach(subFilters => {
      if (Array.isArray(subFilters)) {
        subFilters.forEach(item => {
          if (item.name) {
            const key = item.name.toLowerCase();
            nameCount.set(key, (nameCount.get(key) || 0) + 1);
          }
        });
      }
    });

    Object.entries(this.filters ?? {}).forEach(([category, subFilters]) => {
      if (Array.isArray(subFilters)) {
        subFilters.forEach(item => {
          if (
            (item.name && item.name.toLowerCase().startsWith(userInput.toLowerCase())) ||
            (item.value && item.value.toLowerCase().startsWith(userInput.toLowerCase()))
          ) {
            const key = item.name?.toLowerCase();
            if (key && nameCount.get(key)! > 1) {
              const displayCategory = category.charAt(0).toUpperCase() + category.slice(1);
              this.suggestions.push(`${item.name} (${displayCategory})`);
            } else {
              this.suggestions.push(item.name);
            }
          }
        });
      }
    });

    // limit results to 10 suggestions
    this.suggestions = this.suggestions.slice(0, 10);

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

