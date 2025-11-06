import { Component, OnInit, OnDestroy, ChangeDetectionStrategy, Input, EventEmitter, Output } from '@angular/core';
import { Observable, combineLatest, Subject } from 'rxjs';
import { map, filter, withLatestFrom, takeUntil } from 'rxjs/operators';
import { ContentPanelBase } from '../content-panel-base.component';
import { ComponentCreatorService } from '../../../services/component-creator.service';
import { ContentPanelComponentKey } from '../content-panel-component-keys';
import {
  SearchFacade,
  SearchFilterFacade,
  SearchProviderFacade,
  ResultFilterFacade,
  ResultFilterCategory,
} from '@hcworkspace/shared/content/unified-search/data-access';
import { ISearchResultsPanelComponent } from '@hcworkspace/shared/content/unified-search/ui';
import { SearchResultOptions } from './results-panel.options';
import { ContentSearchEventKeys } from '../../../models/events/content-search-event-keys';

@Component({
  selector: 'mep-content-search-results-panel',
  templateUrl: './results-panel.component.html',
  styleUrls: ['./results-panel.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false,
})
export class ResultsPanelComponent extends ContentPanelBase<ISearchResultsPanelComponent> implements OnInit, OnDestroy {
  @Input() options: SearchResultOptions = new SearchResultOptions();
  @Output() itemSelected = new EventEmitter<any>();
  @Output() itemRowDblClicked = new EventEmitter<any>();

  isSearching$: Observable<boolean>;
  isComponentBusy = false;
  filterCategoryHasBeenSelected = false; // true when one of the left panel list entries gets selected

  private componentSubscriptionActive = new Subject<void>();
  private readonly unsubscribe = new Subject<void>();

  constructor(
    private searchProviderFacade: SearchProviderFacade,
    private searchFilterFacade: SearchFilterFacade,
    private searchFacade: SearchFacade,
    private resultFilterFacade: ResultFilterFacade,
    componentCreatorService: ComponentCreatorService
  ) {
    super(componentCreatorService);
  }

  get contentComponentKey(): ContentPanelComponentKey {
    return ContentPanelComponentKey.searchResults;
  }

  ngOnInit() {
    this.searchProviderFacade.selectedSearchProvider$
      .pipe(
        takeUntil(this.unsubscribe),
        map((provider) => provider.id)
      )
      .subscribe((providerId) => {
        this.componentSubscriptionActive.next();
        this.loadComponent(providerId);
      });

    this.isSearching$ = this.searchFacade.isSearching$;
  }

  bindComponentInputs = (component: ISearchResultsPanelComponent) => {
    this.searchFacade.searchFailed$.pipe(takeUntil(this.componentSubscriptionActive)).subscribe((searchFailed) => {
      component.showDataLoadError = searchFailed;
    });

    this.searchFacade.searchResults$
      .pipe(
        takeUntil(this.componentSubscriptionActive),
        withLatestFrom(
          this.searchFacade.pageNumber$,
          this.searchFacade.totalResultsCount$,
          this.searchProviderFacade.selectedSearchProvider$,
          this.searchFacade.searchResultsCleared$,
          this.searchFacade.pageSize$
        )
      )
      .subscribe(([searchResults, pageNumber, totalCount, provider, searchResultsCleared, pageSize]) => {
        if (searchResultsCleared) {
          component.clearSearchResults();
        } else {
          if (provider.searchAdapter.paginationMode === 'server') {
            component.setPagedSearchResults(searchResults, pageNumber, totalCount);
          } else {
            component.setSearchResults(searchResults);
          }

          if (component.config?.enableSelectedItemHasNoResultsImage) {
            component.showSelectedItemHasNoResultsImage =
              this.filterCategoryHasBeenSelected && (!searchResults || searchResults.length === 0);
            if (component.showSelectedItemHasNoResultsImage) {
              component.showBeginYourSearchImage = false;
              component.showNothingToSearchForImage = false;
            }
          }

          // Set sorting mode based on total results count
          if (totalCount > 1 && totalCount <= pageSize) {
            component.sortingMode = 'multiple';
          } else {
            component.sortingMode = provider.searchAdapter.paginationMode === 'client' ? 'single' : 'none';
          }
        }
      });

    this.searchFacade.selectedSearchResults$
      .pipe(
        takeUntil(this.componentSubscriptionActive),
        withLatestFrom(this.searchProviderFacade.selectedSearchProvider$)
      )
      .subscribe(([selectedSearchResults, provider]) => {
        component.selectedItems = selectedSearchResults;
        const providerKey = provider?.key;

        if (!this.options.enableMultiSelect) {
          this.itemSelected.emit({
            actionKey: ContentSearchEventKeys.actions.selectedItem,
            args: { data: selectedSearchResults[0], providerKey: providerKey },
          });
        }
      });

    combineLatest([this.resultFilterFacade.filterCategories$, this.resultFilterFacade.selectedFilterCategories$])
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(([filterCategories, selectFilterCategories]) => {
        component.filterCategories = filterCategories.map((filterCategory) => ({
          filterKey: filterCategory.filterKey,
          filterTitle: filterCategory.filterTitle,
          filterItems: filterCategory.filterItems.map((filterItem) =>
            this.setFilterItems(selectFilterCategories, filterCategory.filterTitle, filterItem)
          ),
        }));
      });

    this.resultFilterFacade.selectedFilterCategories$
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((selectedFilterCategories) => {
        component.selectedFilterCategories = selectedFilterCategories;
      });

    this.resultFilterFacade.isResultFiltersLoading$
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((isResultFiltersLoading) => {
        component.resultFilterCategoriesLoading = isResultFiltersLoading;
      });

    this.searchProviderFacade.selectedSearchProvider$
      .pipe(takeUntil(this.componentSubscriptionActive), withLatestFrom(this.searchFacade.pageSize$))
      .subscribe(([provider, currentPageSize]) => {
        if (this.options.pageSize != null && this.options.pageSize > 0) {
          this.searchFacade.updatePageSize(this.options.pageSize);
          component.pageSize = this.options.pageSize;
        } else {
          component.pageSize = currentPageSize;
        }
        component.paginationMode = provider.searchAdapter.paginationMode;
      });

    if (component.config?.enableNothingToSearchForImage) {
      combineLatest([this.searchFilterFacade.filterCategories$, this.searchFilterFacade.isLoadingfilters$])
        .pipe(takeUntil(this.componentSubscriptionActive))
        .subscribe(([filterCategories, isLoading]) => {
          if (filterCategories) {
            this.filterCategoryHasBeenSelected = false;
            component.showSelectedItemHasNoResultsImage = false;
            component.showNothingToSearchForImage = filterCategories.length === 0 && !isLoading;
            component.showBeginYourSearchImage = !component.showNothingToSearchForImage;
          }
        });
    }

    if (component.config?.enableSelectedItemHasNoResultsImage) {
      this.searchFilterFacade.selectedFilterCategories$
        .pipe(takeUntil(this.componentSubscriptionActive))
        .subscribe((selectedFilterCategories) => {
          if (selectedFilterCategories?.length) {
            this.filterCategoryHasBeenSelected =
              selectedFilterCategories.filter((item) => !item.hasChildren).length > 0;
          }
        });
    }

    this.searchFacade.isSearching$
      .pipe(
        filter((isSearching) => !!isSearching),
        takeUntil(this.componentSubscriptionActive)
      )
      .subscribe(() => {
        component.showBeginYourSearchImage = false;
      });

    component.enableColumnFilter = this.options.enableColumnFilter;
    component.enableMultiSelect = this.options.enableMultiSelect;

    this.searchFacade.resultDetails$.pipe(takeUntil(this.componentSubscriptionActive)).subscribe((resultDetails) => {
      component.setSearchResultDetails(resultDetails);
    });
  };

  bindComponentOutputs(component: ISearchResultsPanelComponent) {
    component.resultFiltersApplied.pipe(takeUntil(this.unsubscribe)).subscribe((filterCategories) => {
      this.resultFilterFacade.resultFiltersApplied(filterCategories);
    });

    component.pageChanged
      .pipe(
        takeUntil(this.componentSubscriptionActive),
        withLatestFrom(this.searchProviderFacade.selectedSearchProvider$),
        filter(([_, provider]) => provider.searchAdapter.paginationMode === 'server'),
        map(([pageParams, _]) => pageParams)
      )
      .subscribe((pageParams) => {
        this.searchFacade.updatePageNumber(pageParams.pageNumber, pageParams.pageSize);
      });

    component.selectedItemsChanged.pipe(takeUntil(this.componentSubscriptionActive)).subscribe((selectedItemKeys) => {
      this.searchFacade.updateSelectedSearchResults(selectedItemKeys);
    });

    component.componentBusyChange
      .pipe(takeUntil(this.componentSubscriptionActive))
      .subscribe((isComponentBusy) => (this.isComponentBusy = isComponentBusy));

    component.rowDblClicked.pipe(takeUntil(this.componentSubscriptionActive)).subscribe((_) => {
      this.itemRowDblClicked.emit();
    });

    component.searchResultDetailsRequested.pipe(takeUntil(this.componentSubscriptionActive)).subscribe((resultId) => {
      this.searchFacade.loadResultDetails(resultId);
    });
  }

  componentBeforeInit() {
    this.componentSubscriptionActive = new Subject<void>();
  }

  private setFilterItems(selectFilterCategories: ResultFilterCategory[], filterTitle: string, filterItem: string) {
    const selectedFilter = selectFilterCategories.find((selectedFilter) => selectedFilter.filterTitle === filterTitle);
    if (!selectedFilter) {
      return { description: filterItem, isSelected: false };
    }
    return { description: filterItem, isSelected: selectedFilter.filterItems.includes(filterItem) };
  }

  ngOnDestroy() {
    this.unsubscribe.next();
    this.componentSubscriptionActive.next();
  }
}
