import { Component, Inject, Input, OnDestroy, OnInit } from '@angular/core';
import { SharedTakeoffFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';
import { featureScopeName as sharedFeatureScopeName } from '@hcworkspace/hcui/takeoff/shared/feature';
import { ContentSearchOptions } from '@hcworkspace/shared/content-search/feature';
import { ProviderScope, TranslocoService, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { Subject } from 'rxjs';
import { take } from 'rxjs/operators';
import { TakeoffAssembliesStateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-assembly-takeoff',
  templateUrl: './assembly-takeoff.component.html',
  styleUrls: ['./assembly-takeoff.component.scss'],
})
export class AssemblyTakeoffComponent implements OnInit, OnDestroy {
  @Input() panelHeight = 'calc(100vh - 86px)';
  @Input() panelTopPosition: string = '39px';

  contentSearchOptions = new ContentSearchOptions();

  unsubscribe$ = new Subject();

  constructor(
    private stateService: TakeoffAssembliesStateService,
    private translocoService: TranslocoService,
    private sharedTakeoffFacade: SharedTakeoffFacade,
    @Inject(TRANSLOCO_SCOPE) scopes: ProviderScope[]
  ) {
    const featureScope = scopes.find((x) => x.scope === sharedFeatureScopeName);
    this.translocoService
      .selectTranslate('takeoff.addTakeoffButton', {}, featureScope)
      .pipe(take(1))
      .subscribe((translation) => (this.contentSearchOptions.actions.addSearchItem.text = translation));
  }

  ngOnInit() {
    this.stateService.searchProviderConfigs$.pipe(take(1)).subscribe((providerConfigs) => {
      this.contentSearchOptions.providers = providerConfigs;
    });
  }

  onContentSearchReady(options: ContentSearchOptions) {
    options?.api?.events.searchItemAdded$.subscribe((e) => {
      const searchedItem = e.data as any;
      this.sharedTakeoffFacade.takeoffContentSelected(searchedItem.catalog, searchedItem.itemId);
    });
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
