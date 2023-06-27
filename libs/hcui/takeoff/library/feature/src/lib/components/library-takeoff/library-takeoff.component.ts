import { Component, Inject, Input, OnDestroy, OnInit } from '@angular/core';
import { LibraryTakeoffFacade } from '@hcworkspace/hcui/takeoff/library/data-access';
import { SharedTakeoffFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';
import { featureScopeName as sharedFeatureScopeName } from '@hcworkspace/hcui/takeoff/shared/feature';
import { ContentSearchOptions } from '@hcworkspace/shared/content/unified-search/feature';
import { ProviderScope, TranslocoService, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { Subject } from 'rxjs';
import { take, takeUntil } from 'rxjs/operators';
import { HcuiTakeoffLibraryFeatureStateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-library-takeoff',
  templateUrl: './library-takeoff.component.html',
  styleUrls: ['./library-takeoff.component.scss'],
})
export class LibraryTakeoffComponent implements OnInit, OnDestroy {
  @Input() isAutoFittingsEnabled = false;

  contentSearchOptions = new ContentSearchOptions();

  unsubscribe$ = new Subject();

  constructor(
    private stateService: HcuiTakeoffLibraryFeatureStateService,
    private translocoService: TranslocoService,
    private libraryTakeoffFacade: LibraryTakeoffFacade,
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
      this.libraryTakeoffFacade.takeoffContentSelected(e.providerKey, e.data[0].id);
    });
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
