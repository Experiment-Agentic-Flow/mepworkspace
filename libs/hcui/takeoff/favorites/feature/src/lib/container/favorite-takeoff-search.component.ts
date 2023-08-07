import { Component, Inject, Input, OnDestroy, OnInit } from '@angular/core';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { LibraryTakeoffFacade } from '@hcworkspace/hcui/takeoff/library/data-access';
import { AssemblyTakeoffFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { featureScopeName as sharedFeatureScopeName } from '@hcworkspace/hcui/takeoff/shared/feature';
import { ContentSearchOptions } from '@hcworkspace/shared/content/unified-search/feature';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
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
  isLibraryItemSelected = false;
  isAssemblySelected = false;

  constructor(
    private libraryTakeoffFacade: LibraryTakeoffFacade,
    private assemblyTakeoffFacade: AssemblyTakeoffFacade,
    private stateService: TakeoffFavoritesFeatureStateServiceInterface,
    private translocoService: TranslocoService,
    private toastService: MepToastService,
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

      switch(catalog) {
        case Catalog.Assemblies:
        case Catalog.AssemblyLibrary:
          this.isLibraryItemSelected = false;
          this.isAssemblySelected = true;
          this.assemblyTakeoffFacade.takeoffAssemblyContent(catalog, itemId);
          break;
        case Catalog.Luckins:
          this.toastService.error(
            this.translocoService.translate('favoriteTakeoffFeature.addItem.luckinsError')
          );
          break;
        default:
          this.isAssemblySelected = false;
          this.isLibraryItemSelected = true;
          this.libraryTakeoffFacade.takeoffLibraryContent(catalog, itemId);
      }
    });
  }
}
