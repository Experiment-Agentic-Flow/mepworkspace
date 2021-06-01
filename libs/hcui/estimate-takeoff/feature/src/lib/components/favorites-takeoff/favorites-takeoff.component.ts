import { Component, OnInit } from '@angular/core';
import { ContentSearchService } from '@hcworkspace/shared/content-search/feature';
import { TranslocoService } from '@ngneat/transloco';
import { take } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service'

@Component({
  selector: 'hcworkspace-favorites-takeoff',
  templateUrl: './favorites-takeoff.component.html',
  styleUrls: ['./favorites-takeoff.component.scss']
})
export class FavoritesTakeoffComponent implements OnInit {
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
