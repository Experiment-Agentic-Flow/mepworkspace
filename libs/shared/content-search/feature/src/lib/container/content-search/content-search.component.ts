import { Component, OnDestroy, OnInit } from '@angular/core';
import { ContentSearchService } from '../../services/content-search.service';
import { ContentSearchOptions } from '../../models/content-search-options';
import { ContentSearchFacade } from '@hcworkspace/shared/content-search/data-access';
import { EventPublisherService } from '../../services/event-publisher.service';
import { ContentSearchConfigurationService } from '../../services/content-search-configuration.service';

@Component({
  selector: 'mep-content-search',
  templateUrl: './content-search.component.html',
  styleUrls: ['./content-search.component.scss'],
})
export class ContentSearchComponent implements OnInit, OnDestroy {
  contentSearchOptions: ContentSearchOptions;

  constructor(
    private contentSearchService: ContentSearchService,
    private contentSearchFacade: ContentSearchFacade,
    private eventPublisherService: EventPublisherService,
    private configurationService: ContentSearchConfigurationService
  ) {
    this.contentSearchOptions = this.contentSearchService.options;
  }

  ngOnInit() {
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
