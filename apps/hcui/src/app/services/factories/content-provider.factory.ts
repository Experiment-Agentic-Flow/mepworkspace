import { Injectable } from '@angular/core';
import {
  ContentProvider,
  Discriminator,
  DiscriminatorIndustry,
  Region,
} from '@hcworkspace/data-models/estimate-models';
import {
  AssembliesContentProvider,
  AssembliesContentProviderWithDrillDown,
  AssemblyFavoritesContentProvider,
  AssemblyLibraryContentProvider,
  BuildingDataContentProvider,
  DiscoveryHvacRectangularProvider,
  DiscoveryHvacRoundProvider,
  DiscoveryNAElectricalContentProvider,
  DiscoveryUKElectricalContentProvider,
  DiscoveryUKMechanicalContentProvider,
  FavoritesContentProvider,
  ItemLibraryContentProvider,
  LuckinsContentProvider,
  LuckinsIghContentProvider,
} from '@hcworkspace/hcui/content-providers/feature';
import { ItemManagerFacade } from '@hcworkspace/hcui/item-manager/data-access';
import { FavoriteViewModel } from '@hcworkspace/hcui/item-manager/model';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content-search/feature';
import { AssembliesHelper, FEA_MEP_CRAFTTABLE } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { combineLatest, Observable, of, Subject } from 'rxjs';
import { filter, map, takeUntil } from 'rxjs/operators';
import * as env from '../../../environments/environment';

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
    private appSettingsFacade: ApplicationSettingsFacade,
    private buildingDataProvider: BuildingDataContentProvider,
    private luckinsProvider: LuckinsContentProvider,
    private luckinsIghProvider: LuckinsIghContentProvider,
    private discoveryNAElectricalProvider: DiscoveryNAElectricalContentProvider,
    private dicoveryUKElectricalProvider: DiscoveryUKElectricalContentProvider,
    private discoveryUKMechanicalProvider: DiscoveryUKMechanicalContentProvider,
    private itemLibraryProvider: ItemLibraryContentProvider,
    private favoritesContentProvider: FavoritesContentProvider,
    private itemManagerFacade: ItemManagerFacade,
    private assemblyFavoritesContentProvider: AssemblyFavoritesContentProvider,
    private assembliesProvider: AssembliesContentProvider,
    private assembliesProviderWithDrillDown: AssembliesContentProviderWithDrillDown,
    private assemblyLibraryProvider: AssemblyLibraryContentProvider,
    private hvacRectangularProvider: DiscoveryHvacRectangularProvider,
    private hvacRoundProvider: DiscoveryHvacRoundProvider,
    private assembliesHelper: AssembliesHelper
  ) {
    this.favoritesContentProviders$ = of([this.favoritesContentProvider]);

    this.hvacContentProviders$ = this.licenseFacade.featureHvacIndustry$.pipe(
      takeUntil(this.unsubscribe$),
      map((isHvacFeatureEnabled) => {
        return isHvacFeatureEnabled ? [this.hvacRectangularProvider, this.hvacRoundProvider] : [];
      })
    );

    this.libraryTakeoffProviders$ = combineLatest([
      this.licenseFacade.isUkLicenseFlag$,
      this.licenseFacade.featureTopazDiscoveryUK$,
      this.licenseFacade.isCHLicenseFlag$,
      this.estimatesFacade.selectedEstimate$.pipe(filter((estimate) => !!estimate)),
      this.licenseFacade.featureDevRefactorTakeoff$,
    ]).pipe(
      takeUntil(this.unsubscribe$),
      map(
        ([isUKLicense, isTopazDiscoveryUKEnabled, isCHLicense, selectedEstimate, isRefactorTakeoffEnabled]: [
          boolean,
          boolean,
          boolean,
          Estimate,
          boolean
        ]) => {
          if (!isRefactorTakeoffEnabled) {
            return [];
          }
          return this.getContentProviders(
            isUKLicense,
            isTopazDiscoveryUKEnabled,
            isCHLicense,
            selectedEstimate.industry,
            false,
            false,
            false
          );
        }
      )
    );

    this.assembliesContentProviders$ = combineLatest([
      this.appSettingsFacade.applicationSettings$.pipe(map((x) => x.region)),
      this.licenseFacade.featureCraftTableAssembly$,
      this.licenseFacade.license$,
      this.estimatesFacade.selectedEstimate$.pipe(filter((estimate) => !!estimate)),
      this.licenseFacade.featureFlagData$.pipe(map((data) => data.TruEst_AssembliesDrilldowns)),
    ]).pipe(
      takeUntil(this.unsubscribe$),
      map(
        ([customerRegion, isCraftTableAssembliesEnabled, license, selectedEstimate, isAssembliesDrillDownEnabled]) => {
          return this.getAssembliesContentProviders(
            customerRegion,
            isCraftTableAssembliesEnabled,
            license.features,
            selectedEstimate.industry,
            isAssembliesDrillDownEnabled
          );
        }
      )
    );

    this.takeoffAssemblyFavoritesContentProviders$ = of([this.assemblyFavoritesContentProvider]);

    this.favoriteItemsContentProviders$ = combineLatest([
      this.licenseFacade.isUkLicenseFlag$,
      this.licenseFacade.featureTopazDiscoveryUK$,
      this.licenseFacade.isCHLicenseFlag$,
      this.itemManagerFacade.selectedFavorite$.pipe(filter((selectedFavourite) => !!selectedFavourite)),
      this.licenseFacade.featureCraftTableAssembly$,
      this.licenseFacade.featureImproveFavorites$,
      this.licenseFacade.featureFlagData$.pipe(map((data) => data.TruEst_AssembliesDrilldowns)),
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
          isAssembliesDrillDownEnabled,
        ]: [boolean, boolean, boolean, FavoriteViewModel, boolean, boolean, boolean]) => {
          return this.getContentProviders(
            isUKLicense,
            isTopazDiscoveryUkEnabled,
            isCHLicense,
            selectedFavorite.industry,
            isCraftTableAssembliesEnabled,
            isAssembliesDrillDownEnabled,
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
      this.licenseFacade.featureFlagData$.pipe(map((data) => data.TruEst_AssembliesDrilldowns)),
    ]).pipe(
      takeUntil(this.unsubscribe$),
      map(
        ([
          isUKLicense,
          isTopazDiscoveryUKEnabled,
          isCHLicense,
          selectedEstimate,
          isCraftTableAssembliesEnabled,
          isAssembliesDrillDownEnabled,
        ]: [boolean, boolean, boolean, Estimate, boolean, boolean]) => {
          return this.getContentProviders(
            isUKLicense,
            isTopazDiscoveryUKEnabled,
            isCHLicense,
            selectedEstimate.industry,
            isCraftTableAssembliesEnabled,
            isAssembliesDrillDownEnabled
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
    isAssembliesDrillDownEnabled: boolean,
    includeAssemblies = true
  ) {
    const contentProviders: ContentProvider[] = [];
    if (isUKLicense) {
      if (isTopazDiscoveryUKEnabled) {
        if (industry === DiscriminatorIndustry.Electrical) {
          contentProviders.push(this.dicoveryUKElectricalProvider);
        }
        if (industry === DiscriminatorIndustry.Mechanical) {
          contentProviders.push(this.discoveryUKMechanicalProvider);
        }
      } else {
        contentProviders.push(this.luckinsProvider);
      }
      if (includeAssemblies && isCraftTableAssembliesEnabled) {
        contentProviders.push(this.assemblyLibraryProvider);
      }
    } else if (isCHLicense) {
      contentProviders.push(this.luckinsIghProvider);
    } else if (industry === DiscriminatorIndustry.Electrical) {
      contentProviders.push(this.discoveryNAElectricalProvider);

      if (includeAssemblies) {
        if (isAssembliesDrillDownEnabled) {
          contentProviders.push(this.assembliesProviderWithDrillDown);
        } else {
          contentProviders.push(this.assembliesProvider);
        }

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

  private getAssembliesContentProviders(
    customerRegion: string,
    isCraftTableAssembliesEnabled: boolean,
    licenseFeatures: string[],
    estimateIndustry: DiscriminatorIndustry,
    isAssembliesDrillDownEnabled: boolean
  ) {
    const contentProviders: ContentProvider[] = [];
    const regionsIndustriesConfig = env.environment.workbenchRegionsIndustriesConfig.regionsIndustries;
    if (
      estimateIndustry === DiscriminatorIndustry.Electrical &&
      (customerRegion === Discriminator.US || customerRegion === Discriminator.CA)
    ) {
      if (isAssembliesDrillDownEnabled) {
        contentProviders.push(this.assembliesProviderWithDrillDown);
      } else {
        contentProviders.push(this.assembliesProvider);
      }
    }
    if (
      isCraftTableAssembliesEnabled &&
      licenseFeatures.indexOf(FEA_MEP_CRAFTTABLE) > -1 &&
      this.assembliesHelper.checkIfSelectedRegionAndIndustriesAreSupported(regionsIndustriesConfig, customerRegion, [
        estimateIndustry,
      ])
    ) {
      contentProviders.push(this.assemblyLibraryProvider);
    }
    return contentProviders;
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
