import { Component, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import {
  SearchFacade,
  ResultFilterFacade,
  ResultFilterCategory,
  SearchProviderFacade,
} from '@hcworkspace/shared/content/unified-search/data-access';
import { map, Observable, Subject, takeUntil, withLatestFrom } from 'rxjs';
import { AppliedResultFilter } from '@hcworkspace/shared/content/unified-search/ui';

@Component({
  selector: 'mep-content-search-results-toolbar',
  templateUrl: './search-results-toolbar.component.html',
  styleUrls: ['./search-results-toolbar.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class SearchResultsToobarComponent implements OnInit, OnDestroy {
  private readonly unsubscribe = new Subject<void>();
  showAppliedResultFilters$: Observable<boolean>;
  resultsTotalCount: number = 0;
  appliedResultFilters: Array<AppliedResultFilter> = [];
  showSortingModeInfo$: Observable<boolean>;
  pageSize$: Observable<number>;
  sortingInfoTooltipKey$: Observable<string>;

  constructor(
    private searchFacade: SearchFacade,
    private resultFilterFacade: ResultFilterFacade,
    private searchProviderFacade: SearchProviderFacade
  ) {}

  ngOnInit(): void {
    this.searchFacade.totalResultsCount$
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((totalResultsCount) => (this.resultsTotalCount = totalResultsCount));

    this.showAppliedResultFilters$ = this.resultFilterFacade.selectedFilterCategories$.pipe(
      map((filterCategories) => filterCategories?.length > 0)
    );

    this.pageSize$ = this.searchFacade.pageSize$;

    this.resultFilterFacade.selectedFilterCategories$
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((selectedFilterCategories) => {
        this.appliedFilters(selectedFilterCategories);
      });

    this.showSortingModeInfo$ = this.searchFacade.totalResultsCount$.pipe(
      withLatestFrom(this.searchFacade.pageSize$),
      map(([totalResultsCount, pageSize]) => totalResultsCount > pageSize)
    );

    this.sortingInfoTooltipKey$ = this.searchProviderFacade.selectedSearchProvider$.pipe(
      map((searchProvider) =>
        searchProvider.searchAdapter.resultsFilteringSupported === true
          ? 'sortingDisabledWithDetails'
          : 'sortingDisabled'
      )
    );
  }

  onFilterSelected(id: string) {
    const selectedFilter = this.appliedResultFilters.find((appliedResultFilters) => appliedResultFilters.id == id);

    this.resultFilterFacade.clearSelectedFilter(selectedFilter.filterText);
  }

  onClearAllFilters() {
    this.resultFilterFacade.clearFiltersApplied();
  }

  private appliedFilters(selectedFilterCategories: ResultFilterCategory[]) {
    this.appliedResultFilters = [];
    let index = 0;
    selectedFilterCategories.forEach((selectedFilterCategory) => {
      const filters = selectedFilterCategory.filterItems.map(
        (filterItem) =>
          ({
            id: `${++index}`,
            filterKey: selectedFilterCategory.filterKey,
            filterText: filterItem,
          }) as AppliedResultFilter
      );
      this.appliedResultFilters.push(...filters);
    });

    this.appliedResultFilters = this.appliedResultFilters.sort((filter1, filter2) =>
      filter1.filterText.localeCompare(filter2.filterText)
    );
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }
}
