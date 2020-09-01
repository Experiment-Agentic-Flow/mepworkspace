import { Component, OnInit } from '@angular/core';
import { ContentSearchService } from '@hcworkspace/shared/content-search/feature';
import { StateService } from '@hcworkspace/hcui/estimate-takeoff/data-access';

@Component({
  selector: 'hcworkspace-takeoff-search',
  templateUrl: './takeoff-search.component.html',
  styleUrls: ['./takeoff-search.component.scss']
})
export class TakeoffSearchComponent implements OnInit {
  constructor(private contentSearchService: ContentSearchService, private stateService: StateService) {}

  ngOnInit() {
    this.stateService.contentProvider$.subscribe(provider => {
      this.contentSearchService.addContentProvider(provider);
    });
  }
}
