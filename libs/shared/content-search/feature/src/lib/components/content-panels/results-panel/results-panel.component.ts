import { Component, OnInit, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { Observable, combineLatest } from 'rxjs';
import { takeWhile, map, filter, withLatestFrom } from 'rxjs/operators';
import { ContentPanelBase } from '../content-panel-base.component';
import { ComponentCreatorService } from '../../../services/component-creator.service';
import { ContentPanelComponentKey } from '../content-panel-component-keys';
import { ContentSearchFacade, SearchProviderFacade } from '@hcworkspace/shared/content-search/data-access';
import { ISearchResultsPanelComponent } from '@hcworkspace/shared/content-search/ui';
import { ContentSearchConfigurationService } from '../../../services/content-search-configuration.service';

@Component({
  selector: 'mep-content-search-results-panel',
  templateUrl: './results-panel.component.html',
  styleUrls: ['./results-panel.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ResultsPanelComponent extends ContentPanelBase<ISearchResultsPanelComponent> implements OnInit, OnDestroy {
  private isAlive = true;
  isSearching$: Observable<boolean>;
  isComponentBusy = false;

  constructor(
    private searchProviderFacade: SearchProviderFacade,
    private contentSearchFacade: ContentSearchFacade,
    private configurationService: ContentSearchConfigurationService,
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
        takeWhile(() => this.isAlive),
        map(provider => provider.id)
      )
      .subscribe(providerId => {
        this.loadComponent(providerId);
      });

    this.isSearching$ = this.contentSearchFacade.isSearching$;
  }

  ngOnDestroy() {
    this.isAlive = false;
  }

  bindComponentInputs = (component: ISearchResultsPanelComponent) => {
    combineLatest([
      this.contentSearchFacade.pageNumber$,
      this.contentSearchFacade.totalResultsCount$,
      this.contentSearchFacade.searchResults$
    ])
      .pipe(
        takeWhile(() => this.isAlive),
        withLatestFrom(this.searchProviderFacade.selectedSearchProvider$)
      )
      .subscribe(([[pageNumber, totalCount, searchResults], provider]) => {
        if (provider.searchAdapter.paginationMode === 'server') {
          component.setPagedSearchResults(searchResults, pageNumber, totalCount);
        } else {
          component.setSearchResults(searchResults);
        }
      });

    this.contentSearchFacade.selectedSearchResults$
      .pipe(takeWhile(() => this.isAlive))
      .subscribe((selectedSearchResults) => {
        component.selectedItems = selectedSearchResults.map((result) => result.id);
      });

    const options = this.configurationService.options;

    this.searchProviderFacade.selectedSearchProvider$
      .pipe(
        withLatestFrom(this.contentSearchFacade.pageSize$),
        takeWhile(() => this.isAlive))
      .subscribe(([provider, currentPageSize]) => {
        if (options.searchResultComponent.pageSize != null && options.searchResultComponent.pageSize > 0) {
          this.contentSearchFacade.updatePageSize(options.searchResultComponent.pageSize);
          component.pageSize = options.searchResultComponent.pageSize;
        } else {
          component.pageSize = currentPageSize;
        }
        component.paginationMode = provider.searchAdapter.paginationMode;
      });

    component.enableColumnFilter = options.searchResultComponent.enableColumnFilter
  };

  bindComponentOutputs(component: ISearchResultsPanelComponent) {
    component.pageChanged
      .pipe(
        takeWhile(() => this.isAlive),
        withLatestFrom(this.searchProviderFacade.selectedSearchProvider$),
        filter(([_, provider]) => provider.searchAdapter.paginationMode === 'server'),
        map(([pageParams, _]) => pageParams)
      )
      .subscribe(pageParams => {
        this.contentSearchFacade.updatePageNumber(pageParams.pageNumber, pageParams.pageSize);
      });

    component.selectedItemsChanged.pipe(takeWhile(() => this.isAlive)).subscribe((selectedItemKeys) => {
      this.contentSearchFacade.updateSelectedSearchResults(selectedItemKeys);
    });

    component.componentBusy.pipe(takeWhile(() => this.isAlive)).subscribe(isComponentBusy => (this.isComponentBusy = isComponentBusy));
  }
}
