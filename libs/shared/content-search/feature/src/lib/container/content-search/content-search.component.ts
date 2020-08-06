import { Component, OnDestroy, OnInit } from '@angular/core';
import { take } from 'rxjs/operators';
import { ContentSearchOptions } from '../../models/content-search-options';
import { ContentSearchFacade, ContentProviderFacade } from '@hcworkspace/shared/content-search/data-access';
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
  showFilterPanel = false;

  constructor(
    private contentSearchFacade: ContentSearchFacade,
    private eventPublisherService: EventPublisherService,
    private configurationService: ContentSearchConfigurationService,
    contentProviderFacade: ContentProviderFacade
  ) {
    this.contentSearchOptions = this.configurationService.options;

    contentProviderFacade.selectedContentProvider$.pipe(take(1))
      .subscribe(p => this.providerSupportsFiltering = p.searchProvider.isFilteringSupported);
  }

  ngOnInit() {
    this.showFilterPanel = this.contentSearchOptions.showFilterPanel && this.providerSupportsFiltering;

    if (this.contentSearchOptions.searchTerm) {
      this.contentSearchFacade.updateSearchTerm(this.contentSearchOptions.searchTerm);
    }
  }

  ngOnDestroy() {
    this.configurationService.resetContentSearchOptions();
    this.eventPublisherService.completeEventStreams();
    this.contentSearchFacade.cancelSearch();
  }

  onActionClicked = (e: { actionKey: string, data: any; }) => {
    this.eventPublisherService.publishEvent(e.actionKey, e.data);
  }
}
