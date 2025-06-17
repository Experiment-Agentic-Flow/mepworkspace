import { Injectable, Signal } from '@angular/core';
import { ContentProvider } from '@hcworkspace/data-models/estimate-models';
import {
  DiscoveryHvacRectangularProvider,
  DiscoveryHvacRoundProvider,
  RecommendedItemsContentProvider,
  TrimbleLibraryAssembliesContentProvider,
  TrimbleLibraryContentProvider,
  TrimbleLibraryWorkbenchAssembliesContentProvider
} from '@hcworkspace/hcui/content-providers/feature';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { ItemLibraryContentProvider } from '@hcworkspace/shared/estimating/content-provider/item-library/feature';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { Observable, Subject, of } from 'rxjs';
import { filter, map, switchMap, takeUntil } from 'rxjs/operators';
import { FeatureFlags } from '../../../../takeoff-flags';

@Injectable({
  providedIn: 'root',
})
export class ContentProviderFactory {
  readonly unsubscribe$ = new Subject<void>();

  contentProviders$: Observable<ContentProvider[]>;
  favoritesContentProviders$: Observable<ContentProvider[]>;
  hvacContentProviders$: Observable<ContentProvider[]>;
  assembliesContentProviders$: Observable<ContentProvider[]>;
  libraryContentProviders$: Observable<ContentProvider[]>;
  searchProviderConfigs$: Observable<ContentSearchProviderConfig[]>;
  libraryTakeoffProviders$: Observable<ContentProvider[]>;
  recommendedItemsContentProviders$: Observable<ContentProvider[]>;
  readonly isHvacFeatureEnabled: Signal<boolean> = this.featureFlagsApi.getFlagStatus(FeatureFlags.TruEst_HVAC);
  assemblyFavoritesContentProviderConfigs$: Observable<ContentSearchProviderConfig[]>;


  constructor(
    private estimatesFacade: EstimatesFacade,
    private itemLibraryProvider: ItemLibraryContentProvider,
    private hvacRectangularProvider: DiscoveryHvacRectangularProvider,
    private hvacRoundProvider: DiscoveryHvacRoundProvider,
    private recommendedItemsContentProvider: RecommendedItemsContentProvider,
    private trimbleLibraryAssembliesContentProvider: TrimbleLibraryAssembliesContentProvider,
    private trimbleLibraryWorkbenchAssembliesContentProvider: TrimbleLibraryWorkbenchAssembliesContentProvider,
    private trimbleLibraryContentProvider: TrimbleLibraryContentProvider,
    private featureFlagsApi: FeatureFlagsApi,
  ) {
    this.recommendedItemsContentProviders$ = of([this.recommendedItemsContentProvider]);

    this.hvacContentProviders$ = of(this.isHvacFeatureEnabled() ? [this.hvacRectangularProvider, this.hvacRoundProvider] : []);

    this.libraryTakeoffProviders$ = this.estimatesFacade.selectedEstimate$.pipe(
      filter((estimate) => !!estimate),
      takeUntil(this.unsubscribe$),
      map((_) => {
        return this.getLibraryContentProviders();
      })
    );
    this.assembliesContentProviders$ = of(this.getAssembliesContentProviders());

    this.libraryContentProviders$ = this.estimatesFacade.selectedEstimate$.pipe(
      filter((estimate) => !!estimate),
      takeUntil(this.unsubscribe$),
      map((_) => {
        return this.getLibraryContentProviders();
      })
    );

    this.contentProviders$ = this.estimatesFacade.selectedEstimate$.pipe(
      filter((estimate) => !!estimate),
      takeUntil(this.unsubscribe$),
      map((_) => {
        return this.getLibraryContentProviders();
      })
    );

  }

  private getLibraryContentProviders(): ContentProvider[] {
    const contentProviders: ContentProvider[] = [];
    contentProviders.push(this.trimbleLibraryContentProvider);
    contentProviders.push(this.itemLibraryProvider);
    return contentProviders;
  }

  private getAssembliesContentProviders() {
    const contentProviders: ContentProvider[] = [];

    contentProviders.push(this.trimbleLibraryAssembliesContentProvider);

    contentProviders.push(this.trimbleLibraryWorkbenchAssembliesContentProvider);

    return contentProviders;
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
