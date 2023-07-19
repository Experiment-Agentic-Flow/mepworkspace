import { Component, Inject, OnDestroy, OnInit } from '@angular/core';
import { ContentSearchOptions } from '@hcworkspace/shared/content/unified-search/feature';
import { ProviderScope, TRANSLOCO_SCOPE, TranslocoService } from '@ngneat/transloco';
import { Subject } from 'rxjs';
import { take, takeUntil } from 'rxjs/operators';
import { TakeoffFavoritesFeatureStateServiceInterface } from '../application-services/state.service';
import { featureScopeName as sharedFeatureScopeName } from '@hcworkspace/hcui/takeoff/shared/feature';

@Component({
  selector: 'mep-favorite-takeoff',
  templateUrl: './favorite-takeoff.component.html',
  styleUrls: ['./favorite-takeoff.component.scss'],
})
export class FavoriteTakeoffComponent implements OnInit, OnDestroy {
  contentSearchOptions = new ContentSearchOptions();
  destroyed$ = new Subject();

  constructor(
    private stateService: TakeoffFavoritesFeatureStateServiceInterface,
    private translocoService: TranslocoService,
    @Inject(TRANSLOCO_SCOPE) private scopes: ProviderScope[]
  ) {

  }

  ngOnInit() {
    const sharedFeatureScope = this.scopes.find((x) => x.scope === sharedFeatureScopeName);
    this.translocoService
      .selectTranslate('takeoff.addTakeoffButton', {}, sharedFeatureScope)
      .pipe(take(1))
      .subscribe((translation) => (this.contentSearchOptions.actions.addSearchItem.text = translation));

    this.stateService.searchProviderConfigs$.pipe(takeUntil(this.destroyed$)).subscribe((providers) => {
      this.contentSearchOptions.providers = providers;
    });
  }

  ngOnDestroy() {
    this.destroyed$.next();
  }
}
