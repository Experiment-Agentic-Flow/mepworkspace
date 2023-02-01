import { Component, Inject, Input, OnDestroy, OnInit } from '@angular/core';
import { SharedTakeoffFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';
import { featureScopeName } from '@hcworkspace/hcui/takeoff/shared/feature';
import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/shared/model';
import { ContentSearchOptions } from '@hcworkspace/shared/content-search/feature';
import { ProviderScope, TranslocoService, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { Subject } from 'rxjs';
import { take, takeUntil } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-hvac-takeoff',
  templateUrl: './hvac-takeoff.component.html',
  styleUrls: ['./hvac-takeoff.component.scss'],
})
export class HvacTakeoffComponent implements OnInit, OnDestroy {
  @Input() panelHeight = 'calc(100vh - 86px)';
  @Input() panelTopPosition: string = '39px';

  contentSearchOptions = new ContentSearchOptions();
  activeTakeoff: ActiveTakeoff;

  unsubscribe$ = new Subject();

  get description() {
    return this.activeTakeoff.description;
  }

  constructor(
    private stateService: StateService,
    private translocoService: TranslocoService,
    private sharedTakeoffFacade: SharedTakeoffFacade,
    @Inject(TRANSLOCO_SCOPE) scopes: ProviderScope[]
  ) {
    const featureScope = scopes.find((x) => x.scope === featureScopeName);
    this.translocoService
      .selectTranslate('takeoff.addTakeoffButton', {}, featureScope)
      .pipe(take(1))
      .subscribe((translation) => (this.contentSearchOptions.actions.addSearchItem.text = translation));
  }

  ngOnInit() {
    this.stateService.hvacContentProviders$.pipe(take(1)).subscribe((providers) => {
      this.contentSearchOptions.providers = providers.map((p) => p.contentSearchConfig);
    });
    this.sharedTakeoffFacade.activeTakeoff$.pipe(takeUntil(this.unsubscribe$)).subscribe((activeTakeoff) => {
      this.activeTakeoff = activeTakeoff;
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

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
