import { Component, Inject, Input, OnDestroy, OnInit } from '@angular/core';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { LibraryTakeoffFacade } from '@hcworkspace/hcui/takeoff/library/data-access';
import { featureScopeName as sharedFeatureScopeName } from '@hcworkspace/hcui/takeoff/shared/feature';
import { ContentSearchOptions } from '@hcworkspace/shared/content/unified-search/feature';
import { ProviderScope, TRANSLOCO_SCOPE, TranslocoService } from '@ngneat/transloco';
import { Subject } from 'rxjs';
import { take, takeUntil } from 'rxjs/operators';
import { TakeoffFavoritesFeatureStateServiceInterface } from '../application-services/state.service';
@Component({
  selector: 'mep-favorite-takeoff',
  templateUrl: './favorite-takeoff-search.component.html',
  styleUrls: ['./favorite-takeoff-search.component.scss'],
})
export class FavoriteTakeoffSearchComponent implements OnInit, OnDestroy {
  @Input() isAutoFittingsEnabled = false;
  
  contentSearchOptions = new ContentSearchOptions();
  destroyed$ = new Subject();
  isLibraryItem = false;

  constructor(
    private libraryTakeoffFacade: LibraryTakeoffFacade,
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

  onContentSearchReady(options: ContentSearchOptions) {
    options.api.events.searchItemsAdded$.subscribe((e) => {
      const selectedItem = e.data[0] as any;
      const itemId = selectedItem.sourceId;
      const catalog = selectedItem.source;
      this.isLibraryItem = ![Catalog.Assemblies, Catalog.AssemblyLibrary].some(x => x === catalog);
      if(this.isLibraryItem) {
        this.libraryTakeoffFacade.libraryContentSelected(catalog, itemId);
      }
    });
  }
}
