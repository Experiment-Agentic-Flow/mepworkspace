import { Component, OnInit, OnDestroy, ChangeDetectionStrategy, Input, EventEmitter, Output } from '@angular/core';
import { Observable, combineLatest, Subject } from 'rxjs';
import { map, filter, withLatestFrom, takeUntil } from 'rxjs/operators';
import { ContentPanelBase } from '../content-panel-base.component';
import { ComponentCreatorService } from '../../../services/component-creator.service';
import { ContentPanelComponentKey } from '../content-panel-component-keys';
import { SearchFacade, SearchFilterCategory, SearchFilterFacade, SearchProviderFacade } from '@hcworkspace/shared/content/unified-search/data-access';
import { ISearchResultsPanelComponent } from '@hcworkspace/shared/content/unified-search/ui';
import { SearchResultOptions } from './results-panel.options';
import { ContentSearchEventKeys } from '../../../models/events/content-search-event-keys';

@Component({
  selector: 'mep-content-search-results-panel',
  templateUrl: './results-panel.component.html',
  styleUrls: ['./results-panel.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ResultsPanelComponent extends ContentPanelBase<ISearchResultsPanelComponent> implements OnInit, OnDestroy {
  @Input() options: SearchResultOptions = new SearchResultOptions();
  @Output() itemSelected = new EventEmitter<any>();
  @Output() itemRowDblClicked = new EventEmitter<any>();

  isSearching$: Observable<boolean>;
  isComponentBusy = false;
  filterCategoryHasBeenSelected = false; // true when one of the left panel list entries gets selected
  filterCategories: SearchFilterCategory[] = undefined;

  private componentSubscriptionActive = new Subject<void>();
  private readonly unsubscribe = new Subject<void>();

  constructor(
    private searchProviderFacade: SearchProviderFacade,
    private searchFilterFacade: SearchFilterFacade,
    private searchFacade: SearchFacade,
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

  filterCategoriesMatch(fcs1: SearchFilterCategory[], fcs2: SearchFilterCategory[]) {
    if (!fcs1 || !fcs2) {
      if (!fcs1 && fcs2)
        return false;

      if (fcs1 && !fcs2)
        return false;

      return true;
    }

    const text1 = fcs1.map(fc => fc.filterHeading).join('\t');
    const text2 = fcs2.map(fc => fc.filterHeading).join('\t');

    return text1 === text2;
  }

  bindComponentInputs = (component: ISearchResultsPanelComponent) => {
    combineLatest([
      this.searchFacade.pageNumber$,
      this.searchFacade.totalResultsCount$,
      this.searchFacade.searchResults$,
    ])
      .pipe(
        takeUntil(this.componentSubscriptionActive),
        withLatestFrom(this.searchProviderFacade.selectedSearchProvider$)
      )
      .subscribe(([[pageNumber, totalCount, searchResults], provider]) => {
        if (provider.searchAdapter.paginationMode === 'server') {
          component.setPagedSearchResults(searchResults, pageNumber, totalCount);
        } else {
          component.setSearchResults(searchResults);
        }
        
        if (component.config?.enableSelectedItemHasNoResultsImage) {
          component.showSelectedItemHasNoResultsImage = this.filterCategoryHasBeenSelected && (! searchResults || searchResults.length === 0);
          if (component.showSelectedItemHasNoResultsImage) {
            component.showBeginYourSearchImage = false;
            component.showNothingToSearchForImage = false;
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
      combineLatest([this.searchFilterFacade.filterCategories$, this.searchFilterFacade.isLoadingfilters$]).pipe(takeUntil(this.componentSubscriptionActive)).subscribe(([filterCategories, isLoading]) => {
        if (filterCategories) {
          const changed = ! this.filterCategoriesMatch(this.filterCategories, filterCategories);
          this.filterCategories = filterCategories;
          if (changed) {
            this.filterCategoryHasBeenSelected = false;
            component.showSelectedItemHasNoResultsImage = false;    
            component.showNothingToSearchForImage = filterCategories.length === 0 && ! isLoading;
            component.showBeginYourSearchImage = ! component.showNothingToSearchForImage;
          }
        }
      });
    }
    
    if (component.config?.enableSelectedItemHasNoResultsImage) {
      this.searchFilterFacade.selectedFilterCategories$.pipe(takeUntil(this.componentSubscriptionActive)).subscribe((selectedFilterCategories) => {
        if (selectedFilterCategories?.length) {
          this.filterCategoryHasBeenSelected = selectedFilterCategories.filter(item => !item.hasChildren).length > 0;
        }
      });
    }

    this.searchFacade.isSearching$.pipe(takeUntil(this.componentSubscriptionActive)).subscribe((isSearching) => {
      if (isSearching) {
        component.showBeginYourSearchImage = false;
      }
    });

    component.enableColumnFilter = this.options.enableColumnFilter;
    component.enableMultiSelect = this.options.enableMultiSelect;
  };

  bindComponentOutputs(component: ISearchResultsPanelComponent) {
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

    component.componentBusy
      .pipe(takeUntil(this.componentSubscriptionActive))
      .subscribe((isComponentBusy) => (this.isComponentBusy = isComponentBusy));

    component.rowDblClicked.pipe(takeUntil(this.componentSubscriptionActive)).subscribe((_) => {
      this.itemRowDblClicked.emit();
    });
  }

  componentBeforeInit() {
    this.componentSubscriptionActive = new Subject<void>();
  }

  ngOnDestroy() {
    this.unsubscribe.next();
    this.componentSubscriptionActive.next();
  }
}
