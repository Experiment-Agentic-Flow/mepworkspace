import { Component, OnInit, OnDestroy, ChangeDetectionStrategy, Input } from '@angular/core';
import { Observable, combineLatest, Subject } from 'rxjs';
import { map, filter, withLatestFrom, takeUntil } from 'rxjs/operators';
import { ContentPanelBase } from '../content-panel-base.component';
import { ComponentCreatorService } from '../../../services/component-creator.service';
import { ContentPanelComponentKey } from '../content-panel-component-keys';
import { SearchFacade, SearchProviderFacade } from '@hcworkspace/shared/content-search/data-access';
import { ISearchResultsPanelComponent } from '@hcworkspace/shared/content-search/ui';
import { SearchResultOptions } from './results-panel.options';

@Component({
  selector: 'mep-content-search-results-panel',
  templateUrl: './results-panel.component.html',
  styleUrls: ['./results-panel.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ResultsPanelComponent extends ContentPanelBase<ISearchResultsPanelComponent> implements OnInit, OnDestroy {
  @Input() options: SearchResultOptions = new SearchResultOptions();
  isSearching$: Observable<boolean>;
  isComponentBusy = false;
  private readonly unsubscribe = new Subject();

  constructor(
    private searchProviderFacade: SearchProviderFacade,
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
        this.loadComponent(providerId);
      });

    this.isSearching$ = this.searchFacade.isSearching$;
  }

  ngOnDestroy() {
    this.unsubscribe.next();
  }

  bindComponentInputs = (component: ISearchResultsPanelComponent) => {
    combineLatest([
      this.searchFacade.pageNumber$,
      this.searchFacade.totalResultsCount$,
      this.searchFacade.searchResults$,
    ])
      .pipe(takeUntil(this.unsubscribe), withLatestFrom(this.searchProviderFacade.selectedSearchProvider$))
      .subscribe(([[pageNumber, totalCount, searchResults], provider]) => {
        if (provider.searchAdapter.paginationMode === 'server') {
          component.setPagedSearchResults(searchResults, pageNumber, totalCount);
        } else {
          component.setSearchResults(searchResults);
        }
      });

    this.searchFacade.selectedSearchResults$.pipe(takeUntil(this.unsubscribe)).subscribe((selectedSearchResults) => {
      component.selectedItems = selectedSearchResults.map((result) => result.id);
    });

    this.searchProviderFacade.selectedSearchProvider$
      .pipe(takeUntil(this.unsubscribe), withLatestFrom(this.searchFacade.pageSize$))
      .subscribe(([provider, currentPageSize]) => {
        if (this.options.pageSize != null && this.options.pageSize > 0) {
          this.searchFacade.updatePageSize(this.options.pageSize);
          component.pageSize = this.options.pageSize;
        } else {
          component.pageSize = currentPageSize;
        }
        component.paginationMode = provider.searchAdapter.paginationMode;
      });

    component.enableColumnFilter = this.options.enableColumnFilter;
  };

  bindComponentOutputs(component: ISearchResultsPanelComponent) {
    component.pageChanged
      .pipe(
        takeUntil(this.unsubscribe),
        withLatestFrom(this.searchProviderFacade.selectedSearchProvider$),
        filter(([_, provider]) => provider.searchAdapter.paginationMode === 'server'),
        map(([pageParams, _]) => pageParams)
      )
      .subscribe((pageParams) => {
        this.searchFacade.updatePageNumber(pageParams.pageNumber, pageParams.pageSize);
      });

    component.selectedItemsChanged.subscribe((selectedItemKeys) => {
      this.searchFacade.updateSelectedSearchResults(selectedItemKeys);
    });

    component.componentBusy.subscribe((isComponentBusy) => (this.isComponentBusy = isComponentBusy));
  }

  componentReady() {}
}
