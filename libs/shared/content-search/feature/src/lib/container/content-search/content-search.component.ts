import { Component, OnDestroy } from '@angular/core';
import { ContentSearchService } from '../../services/content-search.service';
import { ContentSearchOptions } from '../../models/content-search-options';
import { ContentSearchFacade } from '@hcworkspace/shared/content-search/data-access';
import { EventPublisherService } from '../../services/event-publisher.service';

@Component({
  selector: 'mep-content-search',
  templateUrl: './content-search.component.html',
  styleUrls: ['./content-search.component.scss'],
})
export class ContentSearchComponent implements OnDestroy {
  contentSearchOptions: ContentSearchOptions;
  
  constructor(contentSearchService: ContentSearchService, private contentSearchFacade: ContentSearchFacade, private eventPublisherService: EventPublisherService) { 
    this.contentSearchOptions = contentSearchService.options;
  }

  ngOnDestroy() {
    this.contentSearchFacade.cancelSearch();
    this.eventPublisherService.completeEventStreams();
  }

  onActionClicked = (e: { actionKey: string, data: any; }) => {
    this.eventPublisherService.publishEvent(e.actionKey, e.data);
  }
}
