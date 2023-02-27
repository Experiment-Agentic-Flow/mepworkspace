import { Injectable } from '@angular/core';
import { ContentProvider, DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import {
  AssembliesContentProvider,
  AssemblyFavoritesContentProvider,
  AssemblyLibraryContentProvider,
  BuildingDataContentProvider,
  DiscoveryHvacRectangularProvider,
  DiscoveryHvacRoundProvider,
  DiscoveryNAElectricalContentProvider,
  DiscoveryUKElectricalContentProvider,
  FavoritesContentProvider,
  ItemLibraryContentProvider,
  LuckinsContentProvider,
  LuckinsIghContentProvider,
} from '@hcworkspace/hcui/content-providers/feature';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { ItemManagerFacade } from '@hcworkspace/hcui/item-manager/data-access';
import { FavoriteViewModel } from '@hcworkspace/hcui/item-manager/model';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content-search/feature';
import { FEA_MEP_CRAFTTABLE } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { combineLatest, Observable, of, Subject } from 'rxjs';
import { filter, map, takeUntil } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class ContentProviderFactory {
  readonly unsubscribe$ = new Subject();

  contentProviders$: Observable<ContentProvider[]>;
  favoritesContentProviders$: Observable<ContentProvider[]>;
  takeoffAssemblyFavoritesContentProviders$: Observable<ContentProvider[]>;
  favoriteItemsContentProviders$: Observable<ContentProvider[]>;
  hvacContentProviders$: Observable<ContentProvider[]>;
  assembliesContentProviders$: Observable<ContentProvider[]>;
  libraryContentProviders$: Observable<ContentProvider[]>;
  searchProviderConfigs$: Observable<ContentSearchProviderConfig[]>;
  libraryTakeoffProviders$: Observable<ContentProvider[]>;

  constructor(
    private licenseFacade: LicenseFacade,
    private estimatesFacade: EstimatesFacade,
    private buildingDataProvider: BuildingDataContentProvider,
    private luckinsProvider: LuckinsContentProvider,
    private luckinsIghProvider: LuckinsIghContentProvider,
    private discoveryNAElectricalProvider: DiscoveryNAElectricalContentProvider,
    private dicoveryUKElectricalProvider: DiscoveryUKElectricalContentProvider,
    private itemLibraryProvider: ItemLibraryContentProvider,
    private favoritesContentProvider: FavoritesContentProvider,
    private itemManagerFacade: ItemManagerFacade,
    private assemblyFavoritesContentProvider: AssemblyFavoritesContentProvider,
    private assembliesProvider: AssembliesContentProvider,
    private assemblyLibraryProvider: AssemblyLibraryContentProvider,
    private hvacRectangularProvider: DiscoveryHvacRectangularProvider,
    private hvacRoundProvider: DiscoveryHvacRoundProvider
  ) {
    this.favoritesContentProviders$ = of([this.favoritesContentProvider]);

    this.hvacContentProviders$ = this.licenseFacade.featureHvacIndustry$.pipe(
      takeUntil(this.unsubscribe$),
      map((isHvacFeatureEnabled) => {
        return isHvacFeatureEnabled ? [this.hvacRectangularProvider, this.hvacRoundProvider] : [];
      })
    );

    this.libraryTakeoffProviders$ = this.licenseFacade.featureDevRefactorTakeoff$.pipe(
      takeUntil(this.unsubscribe$),
      map((isRefactorTakeoffFeatureEnabled) => {
        return isRefactorTakeoffFeatureEnabled ? [this.buildingDataProvider, this.itemLibraryProvider] : [];
      })
    );

    this.assembliesContentProviders$ = combineLatest([
      this.licenseFacade.featureCraftTableAssembly$,
      this.licenseFacade.license$,
    ]).pipe(
      takeUntil(this.unsubscribe$),
      map(([isCraftTableAssembliesEnabled, license]) => {
        return isCraftTableAssembliesEnabled && license.features.indexOf(FEA_MEP_CRAFTTABLE) > -1
          ? [this.assembliesProvider, this.assemblyLibraryProvider]
          : [this.assembliesProvider];
      })
    );

    this.takeoffAssemblyFavoritesContentProviders$ = of([this.assemblyFavoritesContentProvider]);

    this.favoriteItemsContentProviders$ = combineLatest([
      this.licenseFacade.isUkLicenseFlag$,
      this.licenseFacade.featureTopazDiscoveryUK$,
      this.licenseFacade.isCHLicenseFlag$,
      this.itemManagerFacade.selectedFavorite$.pipe(filter((selectedFavourite) => !!selectedFavourite)),
      this.licenseFacade.featureCraftTableAssembly$,
      this.licenseFacade.featureImproveFavorites$,
    ]).pipe(
      takeUntil(this.unsubscribe$),
      //anything over 6 observables in a combine latest needs to be typed
      map(
        ([
          isUKLicense,
          isTopazDiscoveryUkEnabled,
          isCHLicense,
          selectedFavorite,
          isCraftTableAssembliesEnabled,
          isImproveFavoritesEnabled,
        ]: [boolean, boolean, boolean, FavoriteViewModel, boolean, boolean]) => {
          return this.getContentProviders(
            isUKLicense,
            isTopazDiscoveryUkEnabled,
            isCHLicense,
            selectedFavorite.industry,
            isCraftTableAssembliesEnabled,
            !isImproveFavoritesEnabled
          );
        }
      )
    );

    this.libraryContentProviders$ = combineLatest([
      this.licenseFacade.isUkLicenseFlag$,
      this.licenseFacade.featureTopazDiscoveryUK$,
      this.licenseFacade.isCHLicenseFlag$,
      this.estimatesFacade.selectedEstimate$.pipe(filter((estimate) => !!estimate)),
    ]).pipe(
      takeUntil(this.unsubscribe$),
      map(
        ([isUKLicense, isTopazDiscoveryUKEnabled, isCHLicense, selectedEstimate]: [
          boolean,
          boolean,
          boolean,
          Estimate
        ]) => {
          return this.getContentProviders(
            isUKLicense,
            isTopazDiscoveryUKEnabled,
            isCHLicense,
            selectedEstimate.industry,
            false,
            false
          );
        }
      )
    );

    this.contentProviders$ = combineLatest([
      this.licenseFacade.isUkLicenseFlag$,
      this.licenseFacade.featureTopazDiscoveryUK$,
      this.licenseFacade.isCHLicenseFlag$,
      this.estimatesFacade.selectedEstimate$.pipe(filter((estimate) => !!estimate)),
      this.licenseFacade.featureCraftTableAssembly$,
    ]).pipe(
      takeUntil(this.unsubscribe$),
      map(
        ([isUKLicense, isTopazDiscoveryUKEnabled, isCHLicense, selectedEstimate, isCraftTableAssembliesEnabled]: [
          boolean,
          boolean,
          boolean,
          Estimate,
          boolean
        ]) => {
          return this.getContentProviders(
            isUKLicense,
            isTopazDiscoveryUKEnabled,
            isCHLicense,
            selectedEstimate.industry,
            isCraftTableAssembliesEnabled
          );
        }
      )
    );
  }

  private getContentProviders(
    isUKLicense: boolean,
    isTopazDiscoveryUKEnabled: boolean,
    isCHLicense: boolean,
    industry: DiscriminatorIndustry,
    isCraftTableAssembliesEnabled: boolean,
    includeAssemblies = true
  ) {
    const contentProviders: ContentProvider[] = [];
    if (isUKLicense) {
      if (isTopazDiscoveryUKEnabled) {
        contentProviders.push(this.dicoveryUKElectricalProvider);
      } else {
        contentProviders.push(this.luckinsProvider);
      }
    } else if (isCHLicense) {
      contentProviders.push(this.luckinsIghProvider);
    } else if (industry === DiscriminatorIndustry.Electrical) {
      contentProviders.push(this.discoveryNAElectricalProvider);

      if (includeAssemblies) {
        contentProviders.push(this.assembliesProvider);
        if (isCraftTableAssembliesEnabled) {
          contentProviders.push(this.assemblyLibraryProvider);
        }
      }
    } else {
      contentProviders.push(this.buildingDataProvider);
    }

    contentProviders.push(this.itemLibraryProvider);
    return contentProviders;
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
