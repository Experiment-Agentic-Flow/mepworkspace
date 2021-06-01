import { Component, OnInit } from '@angular/core';
import { ContentSearchService } from '@hcworkspace/shared/content-search/feature';
import { TranslocoService } from '@ngneat/transloco';
import { take } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service'

@Component({
  selector: 'hcworkspace-quick-takeoff',
  templateUrl: './quick-takeoff.component.html',
  styleUrls: ['./quick-takeoff.component.scss']
})
export class QuickTakeoffComponent implements OnInit {
  constructor(
    private stateService: StateService,
    private translocoService: TranslocoService,
    private contentSearchService: ContentSearchService
  ) {}

  ngOnInit() {
    const options = this.contentSearchService.options;
    options.actions.addSearchItem.text = this.translocoService.translateObject('takeoff.addTakeoffButton');

    this.stateService.favoritesContentProviders$.pipe(take(1)).subscribe((providers) => {
      this.contentSearchService.addSearchProviders(providers.map((p) => p.contentSearchConfig));
    });
  }
}
