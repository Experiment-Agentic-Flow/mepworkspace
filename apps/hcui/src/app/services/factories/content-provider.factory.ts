import { Injectable } from '@angular/core';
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
import { Observable, Subject, combineLatest, of } from 'rxjs';
import { filter, map, takeUntil } from 'rxjs/operators';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Observable, Subject, of } from 'rxjs';
import { filter, map, takeUntil } from 'rxjs/operators';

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

  constructor(
    private estimatesFacade: EstimatesFacade,
    private itemLibraryProvider: ItemLibraryContentProvider,
    private hvacRectangularProvider: DiscoveryHvacRectangularProvider,
    private hvacRoundProvider: DiscoveryHvacRoundProvider,
    private recommendedItemsContentProvider: RecommendedItemsContentProvider,
    private trimbleLibraryAssembliesContentProvider: TrimbleLibraryAssembliesContentProvider,
    private trimbleLibraryWorkbenchAssembliesContentProvider: TrimbleLibraryWorkbenchAssembliesContentProvider,
    private trimbleLibraryContentProvider: TrimbleLibraryContentProvider,
    private featureFlagsApi: FeatureFlagsApi
  ) {
    this.recommendedItemsContentProviders$ = of([this.recommendedItemsContentProvider]);

    this.hvacContentProviders$ = this.featureFlagsApi.featureHvacIndustry$.pipe(
      takeUntil(this.unsubscribe$),
      map((isHvacFeatureEnabled) => {
        return isHvacFeatureEnabled ? [this.hvacRectangularProvider, this.hvacRoundProvider] : [];
      })
    );

    this.libraryTakeoffProviders$ = this.estimatesFacade.selectedEstimate$.pipe(
      filter((estimate) => !!estimate),
      takeUntil(this.unsubscribe$),
      map((_) => {
        return this.getLibraryContentProviders();
      })
    );

    this.assembliesContentProviders$ = this.licenseFacade.license$.pipe(
      filter((license) => !!license),
      map((license) => license.features.indexOf('FEA-MEP-CRAFTTABLE') > -1),
      takeUntil(this.unsubscribe$),
      map((isWorkbenchAssembliesEnabled) => {
        return this.getAssembliesContentProviders(isWorkbenchAssembliesEnabled);
      })
    );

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

  private getContentProviders(isUKLicense: boolean, industry: DiscriminatorIndustry, includeAssemblies = true) {
    const contentProviders: ContentProvider[] = [];
    if (isUKLicense) {
      if (industry === DiscriminatorIndustry.Electrical) {
        contentProviders.push(this.dicoveryUKElectricalProvider);
      }
      if (industry === DiscriminatorIndustry.Mechanical) {
        contentProviders.push(this.discoveryUKMechanicalProvider);
      }

      if (includeAssemblies) {
        contentProviders.push(this.workbenchAssembliesContentProvider);
        if (industry === DiscriminatorIndustry.Electrical) {
          contentProviders.push(this.assembliesUKElectricalProvider);
        }
        if (industry === DiscriminatorIndustry.Mechanical) {
          contentProviders.push(this.assembliesUKMechanicalProvider);
        }
      }
    } else if (industry === DiscriminatorIndustry.Electrical) {
      contentProviders.push(this.discoveryNAElectricalProvider);

      if (includeAssemblies) {
        contentProviders.push(this.assembliesNAProvider);
        contentProviders.push(this.workbenchAssembliesContentProvider);
      }
    } else {
      contentProviders.push(this.discoveryNAMechanicalProvider);
    }

    contentProviders.push(this.itemLibraryProvider);
    return contentProviders;
  }

  private getAssembliesContentProviders(isFeatureTopazUserPricing: boolean) {
  private getAssembliesContentProviders(isWorkbenchAssembliesEnabled: boolean) {
    const contentProviders: ContentProvider[] = [];

    contentProviders.push(this.trimbleLibraryAssembliesContentProvider);

    if (isWorkbenchAssembliesEnabled) {
      contentProviders.push(this.trimbleLibraryWorkbenchAssembliesContentProvider);
    }

    return contentProviders;
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
