import { Component, OnInit, OnDestroy } from '@angular/core';
import { ContentSearchService } from '@hcworkspace/shared/content-search/feature';
import { takeWhile } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { CreateJobItemModel } from '@hcworkspace/hcui/picklist/data-access';
import { LuckinsFittingViewModel } from '@hcworkspace/shared/content-providers/luckins/data-access';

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
      providers.forEach(provider => {
        const f = provider.getItemDetails<CreateJobItemModel, LuckinsFittingViewModel>("1", (item) => {
          return {} as CreateJobItemModel;
        }
        );
        this.contentSearchService.addContentProvider(provider.contentSearchConfig)
      });
    });
    this.contentSearchService.options.persistSearchState = true;
  }

  ngOnDestroy(): void {
    this.alive = false;
  }
}
