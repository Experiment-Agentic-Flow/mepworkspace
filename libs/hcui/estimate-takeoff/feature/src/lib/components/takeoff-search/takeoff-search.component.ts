import { Component, OnInit, OnDestroy } from '@angular/core';
import { ContentSearchService } from '@hcworkspace/shared/content-search/feature';
import { StateService } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { takeWhile } from 'rxjs/operators';

@Component({
  selector: 'hcworkspace-takeoff-search',
  templateUrl: './takeoff-search.component.html',
  styleUrls: ['./takeoff-search.component.scss']
})
export class TakeoffSearchComponent implements OnInit, OnDestroy {
  alive = true;

  constructor(private contentSearchService: ContentSearchService, private stateService: StateService) {}

  ngOnInit() {
    this.stateService.contentProviders$.pipe(takeWhile(() => this.alive)).subscribe(providers => {
      providers.forEach(provider => this.contentSearchService.addContentProvider(provider));
    });
  }

  ngOnDestroy(): void {
    this.alive = false;
  }
}
