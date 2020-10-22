import { Component, OnInit, OnDestroy, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { Observable, combineLatest } from 'rxjs';
import { takeWhile, map, filter, withLatestFrom } from 'rxjs/operators';
import { ContentPanelBase } from '../content-panel-base.component';
import { ComponentCreatorService } from '../../../services/component-creator.service';
import { ContentPanelComponentKey } from '../content-panel-component-keys';
import { ContentSearchFacade, ContentProviderFacade } from '@hcworkspace/shared/content-search/data-access';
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
    private contentProviderFacade: ContentProviderFacade,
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
    this.contentProviderFacade.selectedContentProvider$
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
        withLatestFrom(this.contentProviderFacade.selectedContentProvider$)
      )
      .subscribe(([[pageNumber, totalCount, searchResults], provider]) => {
        if (provider.searchProvider.paginationMode === 'server') {
          component.setPagedSearchResults(searchResults, pageNumber, totalCount);
        } else {
          component.setSearchResults(searchResults);
        }
      });

    const options = this.configurationService.options;

    this.contentProviderFacade.selectedContentProvider$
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
        component.paginationMode = provider.searchProvider.paginationMode;
      });

    component.enableColumnFilter = options.searchResultComponent.enableColumnFilter
  };

  bindComponentOutputs(component: ISearchResultsPanelComponent) {
    component.pageChanged
      .pipe(
        takeWhile(() => this.isAlive),
        withLatestFrom(this.contentProviderFacade.selectedContentProvider$),
        filter(([_, provider]) => provider.searchProvider.paginationMode === 'server'),
        map(([pageParams, _]) => pageParams)
      )
      .subscribe(pageParams => {
        this.contentSearchFacade.gotoPage(pageParams.pageNumber, pageParams.pageSize);
      });

    component.selectionChanged
      .pipe(takeWhile(() => this.isAlive))
      .subscribe(selectedItemKeys => this.contentSearchFacade.updateSelectedSearchResults(selectedItemKeys));

    component.componentBusy.pipe(takeWhile(() => this.isAlive)).subscribe(isComponentBusy => (this.isComponentBusy = isComponentBusy));
  }
}
