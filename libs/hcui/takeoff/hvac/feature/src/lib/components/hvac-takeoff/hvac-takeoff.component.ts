import { Component, OnInit, Input, Inject } from '@angular/core';
import { take } from 'rxjs/operators';
import { ProviderScope, TranslocoService, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { ContentSearchOptions } from '@hcworkspace/shared/content-search/feature';
import { StateService } from '../../application-services/state.service';
import { SharedTakeoffFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';

@Component({
  selector: 'mep-hvac-takeoff',
  templateUrl: './hvac-takeoff.component.html',
  styleUrls: ['./hvac-takeoff.component.scss'],
})
export class HvacTakeoffComponent implements OnInit {
  @Input() panelHeight = 'calc(100vh - 86px)';

  contentSearchOptions = new ContentSearchOptions();

  constructor(
    private stateService: StateService,
    private translocoService: TranslocoService,
    private sharedTakeoffFacade: SharedTakeoffFacade,
    @Inject(TRANSLOCO_SCOPE) scopes: ProviderScope[]
  ) {
    const featureScope = scopes.find((x) => x.scope === 'sharedTakeoffFeature');
    this.translocoService
    .selectTranslate('takeoff.addTakeoffButton', {}, featureScope)
    .pipe(take(1))
    .subscribe((translation) => (this.contentSearchOptions.actions.addSearchItem.text = translation));
  }

  ngOnInit() {
    this.stateService.hvacContentProviders$.pipe(take(1)).subscribe((providers) => {
      this.contentSearchOptions.providers = providers.map((p) => p.contentSearchConfig);
    });
  }

  onContentSearchReady(options: ContentSearchOptions) {
    options?.api?.events.searchItemAdded$.subscribe((e) => {
      const searchedItem = e.data as any;
      this.sharedTakeoffFacade.takeoffStarted(
        searchedItem.catalog,
        searchedItem.itemDescription,
        searchedItem.itemId,
        searchedItem.itemType,
        searchedItem.manufacturerName,
        searchedItem.measureType.toLowerCase()
      );
    });
  }
}
