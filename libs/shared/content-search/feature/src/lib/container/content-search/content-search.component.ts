import { Component, OnInit, OnDestroy } from '@angular/core';
import { ContentSearchFacade } from '@hcworkspace/shared/content-search/data-access';

@Component({
  selector: 'mep-content-search',
  templateUrl: './content-search.component.html',
  styleUrls: ['./content-search.component.scss']
})
export class ContentSearchComponent implements OnInit, OnDestroy {
  constructor(private contentSearchFacade: ContentSearchFacade) {}

  ngOnInit() {}

  ngOnDestroy() {
    this.contentSearchFacade.cancelSearch();
  }
}
