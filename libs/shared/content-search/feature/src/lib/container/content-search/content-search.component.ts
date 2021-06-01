import { Component, OnDestroy, OnInit } from '@angular/core';
import { Observable } from 'rxjs';
import { map, withLatestFrom, takeWhile } from 'rxjs/operators';
import { ContentSearchOptions } from '../../models/content-search-options';
import { ContentSearchFacade, SearchFilterFacade, SearchProviderFacade } from '@hcworkspace/shared/content-search/data-access';
import { EventPublisherService } from '../../services/event-publisher.service';
import { ContentSearchConfigurationService } from '../../services/content-search-configuration.service';

@Component({
  selector: 'mep-content-search',
  templateUrl: './content-search.component.html',
  styleUrls: ['./content-search.component.scss']
})
export class ContentSearchComponent implements OnInit, OnDestroy {
  contentSearchOptions: ContentSearchOptions;
  providerSupportsFiltering = false;
  showFilterPanel$: Observable<boolean>;
  showBreadcrumb$: Observable<boolean>;
  isSearchPerformed = false;

  constructor(
    private contentSearchFacade: ContentSearchFacade,
    private searchFilterFacade: SearchFilterFacade,
    private eventPublisherService: EventPublisherService,
    private configurationService: ContentSearchConfigurationService,
    searchProviderFacade: SearchProviderFacade
  ) {
    this.contentSearchOptions = this.configurationService.options;

    this.showFilterPanel$ = searchProviderFacade.selectedSearchProvider$.pipe(
      map(provider => this.contentSearchOptions.showFilterPanel && provider.searchAdapter.filterCategoriesSupported)
    );

    this.showBreadcrumb$ = this.searchFilterFacade.selectedFilterCategories$.pipe(
      withLatestFrom(this.showFilterPanel$),
      map(([selectedFilters, showFilterPanel]) => selectedFilters?.length > 0 && showFilterPanel)
    );
  }

  ngOnInit() {
    if (!this.contentSearchOptions.persistSearchState) {
      this.contentSearchFacade.clearState();
    }

    this.contentSearchFacade.searchTerm$.pipe(takeWhile(() => !this.isSearchPerformed)).subscribe(searchTerm => {
      if (searchTerm !== '') {
        this.isSearchPerformed = true;
      }
    });

    if (this.contentSearchOptions.searchTerm) {
      this.contentSearchFacade.updateSearchTerm(this.contentSearchOptions.searchTerm);
    }

    this.contentSearchFacade.isSearching$
      .pipe(takeWhile(() => !this.isSearchPerformed))
      .subscribe(isSearchPerformed => {
        this.isSearchPerformed = isSearchPerformed;
      });
  }

  ngOnDestroy() {
    if (!this.contentSearchOptions.persistSearchState) {
      this.contentSearchFacade.clearState();
      this.configurationService.resetContentSearchOptions();
    }
    this.eventPublisherService.completeEventStreams();
  }

  onActionClicked = (e: { actionKey: string; args: any }) => {
    this.eventPublisherService.publishEvent(e.actionKey, e.args);
  };
}
