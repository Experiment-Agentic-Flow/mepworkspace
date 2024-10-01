import { Injectable } from '@angular/core';
import { ContentProvider, DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import {
  AssembliesContentProvider,
  AssembliesNAContentProvider,
  AssembliesUKElectricalContentProvider,
  AssembliesUKMechanicalContentProvider,
  AssemblyFavoritesContentProvider,
  DiscoveryHvacRectangularProvider,
  DiscoveryHvacRoundProvider,
  DiscoveryNAElectricalContentProvider,
  DiscoveryNAMechanicalContentProvider,
  DiscoveryUKElectricalContentProvider,
  DiscoveryUKMechanicalContentProvider,
  FavoritesContentProvider,
  RecommendedItemsContentProvider,
  TrimbleLibraryAssembliesContentProvider,
  TrimbleLibraryContentProvider,
  TrimbleLibraryWorkbenchAssembliesContentProvider,
  WorkbenchAssembliesContentProvider,
} from '@hcworkspace/hcui/content-providers/feature';
import { ItemManagerFacade } from '@hcworkspace/hcui/item-manager/data-access';
import { FavoriteViewModel } from '@hcworkspace/hcui/item-manager/model';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { ItemLibraryContentProvider } from '@hcworkspace/shared/estimating/content-provider/item-library/feature';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Observable, Subject, combineLatest, of } from 'rxjs';
import { filter, map, takeUntil, withLatestFrom } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class ContentProviderFactory {
  readonly unsubscribe$ = new Subject<void>();

  contentProviders$: Observable<ContentProvider[]>;
  favoritesContentProviders$: Observable<ContentProvider[]>;
  takeoffAssemblyFavoritesContentProviders$: Observable<ContentProvider[]>;
  favoriteItemsContentProviders$: Observable<ContentProvider[]>;
  hvacContentProviders$: Observable<ContentProvider[]>;
  assembliesContentProviders$: Observable<ContentProvider[]>;
  libraryContentProviders$: Observable<ContentProvider[]>;
  searchProviderConfigs$: Observable<ContentSearchProviderConfig[]>;
  libraryTakeoffProviders$: Observable<ContentProvider[]>;
  recommendedItemsContentProviders$: Observable<ContentProvider[]>;

  constructor(
    private licenseFacade: LicenseFacade,
    private estimatesFacade: EstimatesFacade,
    private discoveryNAElectricalProvider: DiscoveryNAElectricalContentProvider,
    private discoveryNAMechanicalProvider: DiscoveryNAMechanicalContentProvider,
    private dicoveryUKElectricalProvider: DiscoveryUKElectricalContentProvider,
    private discoveryUKMechanicalProvider: DiscoveryUKMechanicalContentProvider,
    private itemLibraryProvider: ItemLibraryContentProvider,
    private favoritesContentProvider: FavoritesContentProvider,
    private itemManagerFacade: ItemManagerFacade,
    private assemblyFavoritesContentProvider: AssemblyFavoritesContentProvider,
    private assembliesNAProvider: AssembliesNAContentProvider,
    private assembliesUKElectricalProvider: AssembliesUKElectricalContentProvider,
    private assembliesUKMechanicalProvider: AssembliesUKMechanicalContentProvider,
    private hvacRectangularProvider: DiscoveryHvacRectangularProvider,
    private hvacRoundProvider: DiscoveryHvacRoundProvider,
    private recommendedItemsContentProvider: RecommendedItemsContentProvider,
    private assembliesContentProvider: AssembliesContentProvider,
    private trimbleLibraryAssembliesContentProvider: TrimbleLibraryAssembliesContentProvider,
    private workbenchAssembliesContentProvider: WorkbenchAssembliesContentProvider,
    private trimbleLibraryWorkbenchAssembliesContentProvider: TrimbleLibraryWorkbenchAssembliesContentProvider,
    private trimbleLibraryContentProvider: TrimbleLibraryContentProvider,
    private featureFlagsApi: FeatureFlagsApi
  ) {
    this.favoritesContentProviders$ = of([this.favoritesContentProvider]);
    this.recommendedItemsContentProviders$ = of([this.recommendedItemsContentProvider]);

    this.hvacContentProviders$ = this.featureFlagsApi.featureHvacIndustry$.pipe(
      takeUntil(this.unsubscribe$),
      map((isHvacFeatureEnabled) => {
        return isHvacFeatureEnabled ? [this.hvacRectangularProvider, this.hvacRoundProvider] : [];
      })
    );

    this.libraryTakeoffProviders$ = combineLatest([
      this.featureFlagsApi.isUkLicenseFlag$,
      this.featureFlagsApi.featureTopazUserPricing$,
      this.estimatesFacade.selectedEstimate$.pipe(filter((estimate) => !!estimate)),
    ]).pipe(
      takeUntil(this.unsubscribe$),
      map(([isUKLicense, featureTopazUserPricing, selectedEstimate]: [boolean, boolean, Estimate]) => {
        //add existing content providers when we are without FF
        if (!featureTopazUserPricing) {
          return this.getContentProviders(isUKLicense, selectedEstimate.industry, false);
        } else {
          return this.getLibraryContentProviders();
        }
      })
    );

    this.assembliesContentProviders$ = this.licenseFacade.license$
      .pipe(
        filter((license) => !!license),
        map((license) => license.features.indexOf('FEA-MEP-CRAFTTABLE') > -1)
      )
      .pipe(
        withLatestFrom(this.featureFlagsApi.featureTopazUserPricing$),
        takeUntil(this.unsubscribe$),
        map(([isWorkbenchAssembliesEnabled, featureTopazUserPricing]) => {
          return this.getAssembliesContentProviders(isWorkbenchAssembliesEnabled, featureTopazUserPricing);
        })
      );

    this.takeoffAssemblyFavoritesContentProviders$ = of([this.assemblyFavoritesContentProvider]);

    this.favoriteItemsContentProviders$ = combineLatest([
      this.featureFlagsApi.isUkLicenseFlag$,
      this.itemManagerFacade.selectedFavorite$.pipe(filter((selectedFavourite) => !!selectedFavourite)),
      this.featureFlagsApi.featureImproveFavorites$,
    ]).pipe(
      takeUntil(this.unsubscribe$),
      //anything over 6 observables in a combine latest needs to be typed
      map(([isUKLicense, selectedFavorite, isImproveFavoritesEnabled]: [boolean, FavoriteViewModel, boolean]) => {
        return this.getContentProviders(isUKLicense, selectedFavorite.industry, !isImproveFavoritesEnabled);
      })
    );

    this.libraryContentProviders$ = combineLatest([
      this.featureFlagsApi.isUkLicenseFlag$,
      this.featureFlagsApi.featureTopazUserPricing$,
      this.estimatesFacade.selectedEstimate$.pipe(filter((estimate) => !!estimate)),
    ]).pipe(
      takeUntil(this.unsubscribe$),
      map(([isUKLicense, featureTopazUserPricing, selectedEstimate]: [boolean, boolean, Estimate]) => {
        if (!featureTopazUserPricing) {
          return this.getContentProviders(isUKLicense, selectedEstimate.industry, false);
        } else {
          return this.getLibraryContentProviders();
        }
      })
    );

    this.contentProviders$ = combineLatest([
      this.featureFlagsApi.isUkLicenseFlag$,
      this.estimatesFacade.selectedEstimate$.pipe(filter((estimate) => !!estimate)),
      this.featureFlagsApi.featureTopazUserPricing$,
    ]).pipe(
      takeUntil(this.unsubscribe$),
      map(([isUKLicense, selectedEstimate, featureTopazUserPricing]: [boolean, Estimate, boolean]) => {
        if (featureTopazUserPricing) {
          return this.getLibraryContentProviders();
        }
        return this.getContentProviders(isUKLicense, selectedEstimate.industry);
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

  private getAssembliesContentProviders(isWorkbenchAssembliesEnabled: boolean, isFeatureTopazUserPricing: boolean) {
    const contentProviders: ContentProvider[] = [];

    if (isFeatureTopazUserPricing) {
      contentProviders.push(this.trimbleLibraryAssembliesContentProvider);
    } else {
      contentProviders.push(this.assembliesContentProvider);
    }

    if (isWorkbenchAssembliesEnabled) {
      if (isFeatureTopazUserPricing) {
        contentProviders.push(this.trimbleLibraryWorkbenchAssembliesContentProvider);
      } else {
        contentProviders.push(this.workbenchAssembliesContentProvider);
      }
    }

    return contentProviders;
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
