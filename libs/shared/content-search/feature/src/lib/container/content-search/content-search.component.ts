import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { Observable } from 'rxjs';
import { map, withLatestFrom } from 'rxjs/operators';
import { ContentSearchOptions } from '../../models/content-search-options';
import { ContentSearchFacade, ContentProviderFacade } from '@hcworkspace/shared/content-search/data-access';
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
  @Input() keepAlive: boolean;

  constructor(
    private contentSearchFacade: ContentSearchFacade,
    private eventPublisherService: EventPublisherService,
    private configurationService: ContentSearchConfigurationService,
    contentProviderFacade: ContentProviderFacade
  ) {
    this.contentSearchOptions = this.configurationService.options;

    this.showFilterPanel$ = contentProviderFacade.selectedContentProvider$.pipe(
      map(provider => this.contentSearchOptions.showFilterPanel && provider.searchProvider.filterCategoriesSupported)
    );

    this.showBreadcrumb$ = contentSearchFacade.selectedFilterCategories$.pipe(
      withLatestFrom(this.showFilterPanel$),
      map(([selectedFilters, showFilterPanel]) => selectedFilters && selectedFilters.length > 0 && showFilterPanel)
    );
  }

  ngOnInit() {
    // if(this.keepAlive ===true){
    //     this.contentSearchFacade.searchTerm$.subscribe(
    //     (data) => {
    //         if (data) {
    //           this.contentSearchOptions.searchTerm = data;
    //         }
    //     });
    // }
    if (this.contentSearchOptions.searchTerm) {
      this.contentSearchFacade.updateSearchTerm(this.contentSearchOptions.searchTerm);
    }
  }

  ngOnDestroy() {
    if( this.keepAlive !== true ){
      this.contentSearchFacade.cancelSearch();
      this.configurationService.resetContentSearchOptions();
      this.eventPublisherService.completeEventStreams();
    }
  }

  onActionClicked = (e: { actionKey: string; data: any }) => {
    this.eventPublisherService.publishEvent(e.actionKey, e.data);
  };
}
