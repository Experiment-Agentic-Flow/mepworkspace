import { Component, Inject, OnDestroy, OnInit } from '@angular/core';
import { AssemblyTakeoffSearchFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { featureScopeName as sharedFeatureScopeName } from '@hcworkspace/hcui/takeoff/shared/feature';
import { ContentSearchOptions } from '@hcworkspace/shared/content/unified-search/feature';
import { ProviderScope, TranslocoService, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { Subject } from 'rxjs';
import { take } from 'rxjs/operators';
import { TakeoffAssembliesFeatureStateServiceInterface } from '../../application-services/state.service';

@Component({
  selector: 'mep-assembly-takeoff',
  templateUrl: './assembly-takeoff-search.component.html',
  styleUrls: ['./assembly-takeoff-search.component.scss'],
  providers: [AssemblyTakeoffSearchFacade]
})
export class AssemblyTakeoffSearchComponent implements OnInit, OnDestroy {
  contentSearchOptions = new ContentSearchOptions();

  unsubscribe$ = new Subject();

  constructor(
    private stateService: TakeoffAssembliesFeatureStateServiceInterface,
    private translocoService: TranslocoService,
    private assemblyTakeoffSearchFacade: AssemblyTakeoffSearchFacade,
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
    options?.api?.events.searchItemsAdded$.subscribe((e) => {
      this.assemblyTakeoffSearchFacade.contentSelected(e.providerKey, e.data[0].id);
    });
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
