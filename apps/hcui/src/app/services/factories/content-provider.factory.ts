import { Injectable } from '@angular/core';
import { ContentProvider, Discriminator, DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import {
  AssembliesNAContentProvider,
  AssembliesUKElectricalContentProvider,
  AssembliesUKMechanicalContentProvider,
  AssemblyFavoritesContentProvider,
  WorkbenchAssembliesElectricalContentProvider,
  WorkbenchAssembliesMechanicalContentProvider,
  BuildingDataContentProvider,
  DiscoveryHvacRectangularProvider,
  DiscoveryHvacRoundProvider,
  DiscoveryNAElectricalContentProvider,
  DiscoveryNAMechanicalContentProvider,
  DiscoveryUKElectricalContentProvider,
  DiscoveryUKMechanicalContentProvider,
  FavoritesContentProvider,
  ItemLibraryContentProvider,
  LuckinsContentProvider,
  LuckinsIghContentProvider,
  WorkbenchAssembliesElectricalContentProviderWithCategorySearch,
  WorkbenchAssembliesMechanicalContentProviderWithCategorySearch,
} from '@hcworkspace/hcui/content-providers/feature';
import { ItemManagerFacade } from '@hcworkspace/hcui/item-manager/data-access';
import { FavoriteViewModel } from '@hcworkspace/hcui/item-manager/model';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { AssembliesFacade } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { combineLatest, Observable, of, Subject } from 'rxjs';
import { filter, map, takeUntil } from 'rxjs/operators';
import * as env from '../../../environments/environment';
import { RegionsIndustriesHelper } from '@hcworkspace/shared/estimating/utilities/regions-industries';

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
    private workbenchAssembliesElectricalContentProvider: WorkbenchAssembliesElectricalContentProvider,
    private workbenchAssembliesElectricalContentProviderWithCategorySearch: WorkbenchAssembliesElectricalContentProviderWithCategorySearch,
    private workbenchAssembliesMechanicalContentProvider: WorkbenchAssembliesMechanicalContentProvider,
    private workbenchAssembliesMechanicalContentProviderWithCategorySearch: WorkbenchAssembliesMechanicalContentProviderWithCategorySearch,
    private hvacRectangularProvider: DiscoveryHvacRectangularProvider,
    private hvacRoundProvider: DiscoveryHvacRoundProvider,
    private regionsIndustriesHelper: RegionsIndustriesHelper,
    private assembliesFacade: AssembliesFacade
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
      this.licenseFacade.featureDevTopazDiscoveryNAMech$,
      this.licenseFacade.isCHLicenseFlag$,
      this.estimatesFacade.selectedEstimate$.pipe(filter((estimate) => !!estimate)),
      this.licenseFacade.featureDevRefactorTakeoff$,
    ]).pipe(
      takeUntil(this.unsubscribe$),
      map(
        ([
          isUKLicense,
          isTopazDiscoveryUKEnabled,
          isTopazDiscoveryNAMechEnabled,
          isCHLicense,
          selectedEstimate,
          isRefactorTakeoffEnabled,
        ]: [boolean, boolean, boolean, boolean, Estimate, boolean]) => {
          if (!isRefactorTakeoffEnabled) {
            return [];
          }
          return this.getContentProviders(
            isUKLicense,
            isTopazDiscoveryUKEnabled,
            isTopazDiscoveryNAMechEnabled,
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
      this.assembliesFacade.isRootFoldersLoaded$,
      this.estimatesFacade.selectedEstimate$.pipe(filter((estimate) => !!estimate)),
      this.licenseFacade.featureDevWorkbenchDrilldowns$,
      this.licenseFacade.featureDevUkAssemblies$,
    ]).pipe(
      takeUntil(this.unsubscribe$),
      map(
        ([
          customerRegion,
          isCraftTableAssembliesEnabled,
          isRootFoldersLoaded,
          selectedEstimate,
          isWorkbenchDrilldownEnabled,
          isUkAssembliesEnabled,
        ]) => {
          return this.getAssembliesContentProviders(
            customerRegion,
            isCraftTableAssembliesEnabled,
            isRootFoldersLoaded,
            selectedEstimate.industry,
            isWorkbenchDrilldownEnabled,
            isUkAssembliesEnabled
          );
        }
      )
    );

    this.takeoffAssemblyFavoritesContentProviders$ = of([this.assemblyFavoritesContentProvider]);

    this.favoriteItemsContentProviders$ = combineLatest([
      this.licenseFacade.isUkLicenseFlag$,
      this.licenseFacade.featureTopazDiscoveryUK$,
      this.licenseFacade.featureDevTopazDiscoveryNAMech$,
      this.licenseFacade.isCHLicenseFlag$,
      this.itemManagerFacade.selectedFavorite$.pipe(filter((selectedFavourite) => !!selectedFavourite)),
      this.licenseFacade.featureCraftTableAssembly$,
      this.licenseFacade.featureImproveFavorites$,
      this.licenseFacade.featureDevWorkbenchDrilldowns$,
    ]).pipe(
      takeUntil(this.unsubscribe$),
      //anything over 6 observables in a combine latest needs to be typed
      map(
        ([
          isUKLicense,
          isTopazDiscoveryUkEnabled,
          isTopazDiscoveryNAMechEnabled,
          isCHLicense,
          selectedFavorite,
          isCraftTableAssembliesEnabled,
          isImproveFavoritesEnabled,
          isWorkbenchDrilldownEnabled,
        ]: [boolean, boolean, boolean, boolean, FavoriteViewModel, boolean, boolean, boolean]) => {
          return this.getContentProviders(
            isUKLicense,
            isTopazDiscoveryUkEnabled,
            isTopazDiscoveryNAMechEnabled,
            isCHLicense,
            selectedFavorite.industry,
            isCraftTableAssembliesEnabled,
            isWorkbenchDrilldownEnabled,
            !isImproveFavoritesEnabled
          );
        }
      )
    );

    this.libraryContentProviders$ = combineLatest([
      this.licenseFacade.isUkLicenseFlag$,
      this.licenseFacade.featureTopazDiscoveryUK$,
      this.licenseFacade.featureDevTopazDiscoveryNAMech$,
      this.licenseFacade.isCHLicenseFlag$,
      this.estimatesFacade.selectedEstimate$.pipe(filter((estimate) => !!estimate)),
    ]).pipe(
      takeUntil(this.unsubscribe$),
      map(
        ([isUKLicense, isTopazDiscoveryUKEnabled, isTopazDiscoveryNAMechEnabled, isCHLicense, selectedEstimate]: [
          boolean,
          boolean,
          boolean,
          boolean,
          Estimate
        ]) => {
          return this.getContentProviders(
            isUKLicense,
            isTopazDiscoveryUKEnabled,
            isTopazDiscoveryNAMechEnabled,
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
      this.licenseFacade.featureDevTopazDiscoveryNAMech$,
      this.licenseFacade.isCHLicenseFlag$,
      this.estimatesFacade.selectedEstimate$.pipe(filter((estimate) => !!estimate)),
      this.licenseFacade.featureCraftTableAssembly$,
      this.licenseFacade.featureDevWorkbenchDrilldowns$,
    ]).pipe(
      takeUntil(this.unsubscribe$),
      map(
        ([
          isUKLicense,
          isTopazDiscoveryUKEnabled,
          isTopazDiscoveryNAMechEnabled,
          isCHLicense,
          selectedEstimate,
          isCraftTableAssembliesEnabled,
          isWorkbenchDrilldownEnabled,
        ]: [boolean, boolean, boolean, boolean, Estimate, boolean, boolean]) => {
          return this.getContentProviders(
            isUKLicense,
            isTopazDiscoveryUKEnabled,
            isTopazDiscoveryNAMechEnabled,
            isCHLicense,
            selectedEstimate.industry,
            isCraftTableAssembliesEnabled,
            isWorkbenchDrilldownEnabled
          );
        }
      )
    );
  }

  private getContentProviders(
    isUKLicense: boolean,
    isTopazDiscoveryUKEnabled: boolean,
    isTopazDiscoveryNAMechEnabled: boolean,
    isCHLicense: boolean,
    industry: DiscriminatorIndustry,
    isCraftTableAssembliesEnabled: boolean,
    isWorkbenchDrilldownEnabled: boolean,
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
      if (includeAssemblies) {
        if (industry === DiscriminatorIndustry.Electrical) {
          if (isCraftTableAssembliesEnabled) {
            contentProviders.push(
              isWorkbenchDrilldownEnabled
                ? this.workbenchAssembliesElectricalContentProviderWithCategorySearch
                : this.workbenchAssembliesElectricalContentProvider
            );
          }
          contentProviders.push(this.assembliesUKElectricalProvider);
        }
        if (industry === DiscriminatorIndustry.Mechanical) {
          if (isCraftTableAssembliesEnabled) {
            contentProviders.push(
              isWorkbenchDrilldownEnabled
                ? this.workbenchAssembliesMechanicalContentProviderWithCategorySearch
                : this.workbenchAssembliesMechanicalContentProvider
            );
          }
          contentProviders.push(this.assembliesUKMechanicalProvider);
        }
      }
    } else if (isCHLicense) {
      contentProviders.push(this.luckinsIghProvider);
    } else if (industry === DiscriminatorIndustry.Electrical) {
      contentProviders.push(this.discoveryNAElectricalProvider);

      if (includeAssemblies) {
        contentProviders.push(this.assembliesNAProvider);

        if (isCraftTableAssembliesEnabled) {
          contentProviders.push(
            isWorkbenchDrilldownEnabled
              ? this.workbenchAssembliesElectricalContentProviderWithCategorySearch
              : this.workbenchAssembliesElectricalContentProvider
          );
        }
      }
    } else {
      if (isTopazDiscoveryNAMechEnabled) {
        contentProviders.push(this.discoveryNAMechanicalProvider);
      } else {
        contentProviders.push(this.buildingDataProvider);
      }
    }

    contentProviders.push(this.itemLibraryProvider);
    return contentProviders;
  }

  private getAssembliesContentProviders(
    customerRegion: string,
    isCraftTableAssembliesEnabled: boolean,
    isRootFoldersLoaded: boolean,
    estimateIndustry: DiscriminatorIndustry,
    isWorkbenchDrilldownEnabled: boolean,
    isUkAssembliesEnabled: boolean
  ) {
    const contentProviders: ContentProvider[] = [];
    const regionsIndustries = env.environment.workbenchRegionsIndustries;
    if (
      estimateIndustry === DiscriminatorIndustry.Electrical &&
      (customerRegion === Discriminator.US || customerRegion === Discriminator.CA)
    ) {
      contentProviders.push(this.assembliesNAProvider);
    }

    if (customerRegion === Discriminator.UK && isUkAssembliesEnabled) {
      if (estimateIndustry === DiscriminatorIndustry.Electrical) {
        contentProviders.push(this.assembliesUKElectricalProvider);
      } else if (estimateIndustry === DiscriminatorIndustry.Mechanical) {
        contentProviders.push(this.assembliesUKMechanicalProvider);
      }
    }

    if (
      isCraftTableAssembliesEnabled &&
      isRootFoldersLoaded &&
      this.regionsIndustriesHelper.checkIfSelectedRegionAndIndustriesAreSupported(regionsIndustries, customerRegion, [
        estimateIndustry,
      ])
    ) {
      if (estimateIndustry === DiscriminatorIndustry.Electrical) {
        contentProviders.push(
          isWorkbenchDrilldownEnabled
            ? this.workbenchAssembliesElectricalContentProviderWithCategorySearch
            : this.workbenchAssembliesElectricalContentProvider
        );
      }
      if (estimateIndustry === DiscriminatorIndustry.Mechanical) {
        contentProviders.push(
          isWorkbenchDrilldownEnabled
            ? this.workbenchAssembliesMechanicalContentProviderWithCategorySearch
            : this.workbenchAssembliesMechanicalContentProvider
        );
      }
    }
    return contentProviders;
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
