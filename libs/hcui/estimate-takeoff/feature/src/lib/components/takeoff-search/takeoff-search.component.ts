import { Component, OnInit, OnDestroy } from '@angular/core';
import { ContentSearchService } from '@hcworkspace/shared/content-search/feature';
import { TranslocoService } from '@ngneat/transloco';
import { takeWhile } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'hcworkspace-takeoff-search',
  templateUrl: './takeoff-search.component.html',
  styleUrls: ['./takeoff-search.component.scss']
})
export class TakeoffSearchComponent implements OnInit, OnDestroy {
  alive = true;
  visible: boolean;

  constructor(private contentSearchService: ContentSearchService, private stateService: StateService,
    private translocoService: TranslocoService
  ) { }

  ngOnInit() {
    const options = this.contentSearchService.options;
    options.actions.addSearchItem.text = this.translocoService.translateObject('takeoff.addTakeoffButton');
    this.stateService.contentProviders$.pipe(takeWhile(() => this.alive)).subscribe(providers => {
      providers.forEach(provider => this.contentSearchService.addContentProvider(provider));
    });
    this.contentSearchService.options.persistSearchState = true;
  }

  ngOnDestroy(): void {
    this.alive = false;
  }
}
