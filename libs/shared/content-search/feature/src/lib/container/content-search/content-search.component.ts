import { Component, OnDestroy, OnInit } from '@angular/core';
import { Observable } from 'rxjs';
import { map, withLatestFrom, takeWhile } from 'rxjs/operators';
import { ContentSearchOptions } from '../../models/content-search-options';
import {
  SearchFacade,
  SearchFilterFacade,
  SearchProviderFacade,
} from '@hcworkspace/shared/content-search/data-access';
import { EventPublisherService } from '../../services/event-publisher.service';
import { ContentSearchConfigurationService } from '../../services/content-search-configuration.service';

@Component({
  selector: 'mep-content-search',
  templateUrl: './content-search.component.html',
  styleUrls: ['./content-search.component.scss'],
})
export class ContentSearchComponent implements OnInit, OnDestroy {
  contentSearchOptions: ContentSearchOptions;
  providerSupportsFiltering = false;
  showFilterPanel$: Observable<boolean>;
  showBreadcrumb$: Observable<boolean>;
  hasSearched$: Observable<boolean>;
  showSearchPanel$: Observable<boolean>;

  constructor(
    private searchFacade: SearchFacade,
    searchFilterFacade: SearchFilterFacade,
    searchProviderFacade: SearchProviderFacade,
    private eventPublisherService: EventPublisherService,
    private configurationService: ContentSearchConfigurationService,
  ) {
    this.contentSearchOptions = this.configurationService.options;

    this.showSearchPanel$ = searchProviderFacade.selectedSearchProvider$.pipe(
      map((provider) => provider.searchAdapter.keywordSearchSupported)
    );

    this.showFilterPanel$ = searchProviderFacade.selectedSearchProvider$.pipe(
      map((provider) => {
        return this.contentSearchOptions.showFilterPanel && provider.searchAdapter.filterCategoriesSupported;
      })
    );

    this.showBreadcrumb$ = searchFilterFacade.selectedFilterCategories$.pipe(
      withLatestFrom(this.showFilterPanel$),
      map(([selectedFilters, showFilterPanel]) => selectedFilters?.length > 0 && showFilterPanel)
    );

    this.hasSearched$ = this.searchFacade.isSearching$.pipe(
      takeWhile((isSearching) => !isSearching, true),
    );
  }

  ngOnInit() {
    if (this.contentSearchOptions.searchTerm) {
      this.searchFacade.updateSearchTerm(this.contentSearchOptions.searchTerm);
    }
  }

  ngOnDestroy() {
    this.searchFacade.clearState();
    this.configurationService.resetContentSearchOptions();
    this.eventPublisherService.completeEventStreams();
  }

  onActionClicked = (e: { actionKey: string; args: any }) => {
    this.eventPublisherService.publishEvent(e.actionKey, e.args);
  };
}
