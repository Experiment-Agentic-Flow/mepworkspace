import { Component, Inject, Input, OnDestroy, OnInit } from '@angular/core';
import { LibraryTakeoffSearchFacade } from '@hcworkspace/hcui/takeoff/library/data-access';
import { featureScopeName as sharedFeatureScopeName } from '@hcworkspace/hcui/takeoff/shared/feature';
import { ContentSearchOptions } from '@hcworkspace/shared/content/unified-search/feature';
import { ProviderScope, TranslocoService, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { Subject } from 'rxjs';
import { take, takeUntil } from 'rxjs/operators';
import { HcuiTakeoffLibraryFeatureStateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-library-takeoff',
  templateUrl: './library-takeoff-search.component.html',
  styleUrls: ['./library-takeoff-search.component.scss'],
  providers: [LibraryTakeoffSearchFacade]
})
export class LibraryTakeoffSearchComponent implements OnInit, OnDestroy {
  @Input() isAutoFittingsEnabled = false;

  contentSearchOptions = new ContentSearchOptions();

  unsubscribe$ = new Subject();

  constructor(
    private stateService: HcuiTakeoffLibraryFeatureStateService,
    private translocoService: TranslocoService,
    private libraryTakeoffSearchFacade: LibraryTakeoffSearchFacade,
    @Inject(TRANSLOCO_SCOPE) scopes: ProviderScope[]
  ) {
    const sharedFeatureScope = scopes.find((x) => x.scope === sharedFeatureScopeName);
    this.translocoService
      .selectTranslate('takeoff.addTakeoffButton', {}, sharedFeatureScope)
      .pipe(take(1))
      .subscribe((translation) => (this.contentSearchOptions.actions.addSearchItem.text = translation));
  }

  ngOnInit() {
    this.contentSearchOptions.actions.addSearchItem.text =
      this.translocoService.translateObject('takeoff.addTakeoffButton');

    this.stateService.searchProviderConfigs$.pipe(takeUntil(this.unsubscribe$)).subscribe((providers) => {
      this.contentSearchOptions.providers = providers;
    });
  }

  onContentSearchReady(options: ContentSearchOptions) {
    options?.api?.events.searchItemsAdded$.subscribe((e) => {
      this.libraryTakeoffSearchFacade.contentSelected(e.providerKey, e.data[0].id);
    });
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
