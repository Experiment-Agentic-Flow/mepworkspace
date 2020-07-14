import { Component, OnInit, EventEmitter, Output, OnDestroy, Input } from '@angular/core';
import { ContentSearchService } from '../../services/content-search.service';
import { ContentSearchOptions } from '../../models/content-search-options';
import { ContentSearchFacade } from '@hcworkspace/shared/content-search/data-access';

@Component({
  selector: 'mep-content-search',
  templateUrl: './content-search.component.html',
  styleUrls: ['./content-search.component.scss']
})
export class ContentSearchComponent implements OnDestroy {
  contentSearchOptions: ContentSearchOptions;
  
  constructor(private contentSearchService: ContentSearchService, private contentSearchFacade: ContentSearchFacade) { 
    this.contentSearchOptions = contentSearchService.options;
  }

  ngOnDestroy() {
    this.contentSearchFacade.cancelSearch();
  }

  onActionClicked(e: { actionName: string, data: any; }) {
    switch(e.actionName) {
      case 'addSearchItem':
        this.contentSearchService.events.onSearchItemAdded(e.data);
        break;
    }
  }
}
