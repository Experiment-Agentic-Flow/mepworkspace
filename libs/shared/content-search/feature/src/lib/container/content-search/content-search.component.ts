import { Component, OnInit, EventEmitter, Output, OnDestroy, Input } from '@angular/core';
import { ContentSearchService } from '../../services/content-search.service';
import { ContentSearchOptions } from '../../models/content-search-options';

@Component({
  selector: 'mep-content-search',
  templateUrl: './content-search.component.html',
  styleUrls: ['./content-search.component.scss']
})
export class ContentSearchComponent implements OnInit {
  contentSearchOptions: ContentSearchOptions;
  
  constructor(private contentSearchService: ContentSearchService) { 
    this.contentSearchOptions = contentSearchService.options;
  }

  ngOnInit() {
  }

  onActionClicked(e: { actionName: string, data: any; }) {
    switch(e.actionName) {
      case 'addSearchItem':
        this.contentSearchService.events.onSearchItemAdded(e.data);
        break;
    }
  }
}
