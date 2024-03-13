import { Injectable } from '@angular/core';
import { ContentProvider, Discriminator, DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import {
  AssembliesContentProvider,
  AssembliesNAContentProvider,
  AssembliesUKElectricalContentProvider,
  AssembliesUKMechanicalContentProvider,
  AssemblyFavoritesContentProvider,
  BuildingDataContentProvider,
  DiscoveryHvacRectangularProvider,
  DiscoveryHvacRoundProvider,
  DiscoveryNAElectricalContentProvider,
  DiscoveryNAMechanicalContentProvider,
  DiscoveryUKElectricalContentProvider,
  DiscoveryUKMechanicalContentProvider,
  FavoritesContentProvider,
  ItemLibraryContentProvider as ItemLibraryContentProviderOld,
  RecommendedItemsContentProvider,
  WorkbenchAssembliesContentProvider,
  WorkbenchAssembliesElectricalContentProvider,
  WorkbenchAssembliesMechanicalContentProvider,
} from '@hcworkspace/hcui/content-providers/feature';
import { ItemManagerFacade } from '@hcworkspace/hcui/item-manager/data-access';
import { FavoriteViewModel } from '@hcworkspace/hcui/item-manager/model';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { AssembliesFacade } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { RegionsIndustriesHelper } from '@hcworkspace/shared/estimating/utilities/regions-industries';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Observable, Subject, combineLatest, of } from 'rxjs';
import { filter, map, takeUntil } from 'rxjs/operators';
import * as env from '../../../environments/environment';
import { ItemLibraryContentProvider } from '@hcworkspace/shared/estimating/content-provider/item-library/feature';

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
    private appSettingsFacade: ApplicationSettingsFacade,
    private buildingDataProvider: BuildingDataContentProvider,
    private discoveryNAElectricalProvider: DiscoveryNAElectricalContentProvider,
    private discoveryNAMechanicalProvider: DiscoveryNAMechanicalContentProvider,
    private dicoveryUKElectricalProvider: DiscoveryUKElectricalContentProvider,
    private discoveryUKMechanicalProvider: DiscoveryUKMechanicalContentProvider,
    private itemLibraryProviderOld: ItemLibraryContentProviderOld,
    private itemLibraryProvider: ItemLibraryContentProvider,
    private favoritesContentProvider: FavoritesContentProvider,
    private itemManagerFacade: ItemManagerFacade,
    private assemblyFavoritesContentProvider: AssemblyFavoritesContentProvider,
    private assembliesNAProvider: AssembliesNAContentProvider,
    private assembliesUKElectricalProvider: AssembliesUKElectricalContentProvider,
    private assembliesUKMechanicalProvider: AssembliesUKMechanicalContentProvider,
    private workbenchAssembliesElectricalContentProvider: WorkbenchAssembliesElectricalContentProvider,
    private workbenchAssembliesMechanicalContentProvider: WorkbenchAssembliesMechanicalContentProvider,
    private hvacRectangularProvider: DiscoveryHvacRectangularProvider,
    private hvacRoundProvider: DiscoveryHvacRoundProvider,
    private regionsIndustriesHelper: RegionsIndustriesHelper,
    private assembliesFacade: AssembliesFacade,
    private recommendedItemsContentProvider: RecommendedItemsContentProvider,
    private assembliesContentProvider: AssembliesContentProvider,
    private workbenchAssembliesContentProvider: WorkbenchAssembliesContentProvider
  ) {
    this.favoritesContentProviders$ = of([this.favoritesContentProvider]);
    this.recommendedItemsContentProviders$ = of([this.recommendedItemsContentProvider]);

    this.hvacContentProviders$ = this.licenseFacade.featureHvacIndustry$.pipe(
      takeUntil(this.unsubscribe$),
      map((isHvacFeatureEnabled) => {
        return isHvacFeatureEnabled ? [this.hvacRectangularProvider, this.hvacRoundProvider] : [];
      })
    );

    this.libraryTakeoffProviders$ = combineLatest([
      this.licenseFacade.isUkLicenseFlag$,
      this.licenseFacade.featureDevTopazDiscoveryNAMech$,
      this.licenseFacade.featureItemLibraryNew$,
      this.estimatesFacade.selectedEstimate$.pipe(filter((estimate) => !!estimate)),
    ]).pipe(
      takeUntil(this.unsubscribe$),
      map(([isUKLicense, isTopazDiscoveryNAMechEnabled, isItemLibraryNew, selectedEstimate]: [boolean, boolean, boolean, Estimate]) => {
        return this.getContentProviders(isUKLicense, isTopazDiscoveryNAMechEnabled, isItemLibraryNew, selectedEstimate.industry, false);
      })
    );

    this.assembliesContentProviders$ = combineLatest([
      this.appSettingsFacade.applicationSettings$.pipe(map((x) => x.region)),
      this.assembliesFacade.isRootFoldersLoaded$,
      this.estimatesFacade.selectedEstimate$.pipe(filter((estimate) => !!estimate)),
      this.licenseFacade.license$.pipe(
        filter((license) => !!license),
        map((license) => license.features.indexOf('FEA-MEP-CRAFTTABLE') > -1)
      ),
      this.licenseFacade.featureDevFavouritesNewUX$,
    ]).pipe(
      takeUntil(this.unsubscribe$),
      map(
        ([
          customerRegion,
          isRootFoldersLoaded,
          selectedEstimate,
          isWorkbenchAssembliesEnabled,
          isFavoritesNewUXEnabled,
        ]) => {
          return this.getAssembliesContentProviders(
            customerRegion,
            isRootFoldersLoaded,
            selectedEstimate.industry,
            isWorkbenchAssembliesEnabled,
            isFavoritesNewUXEnabled
          );
        }
      )
    );

    this.takeoffAssemblyFavoritesContentProviders$ = of([this.assemblyFavoritesContentProvider]);

    this.favoriteItemsContentProviders$ = combineLatest([
      this.licenseFacade.isUkLicenseFlag$,
      this.licenseFacade.featureDevTopazDiscoveryNAMech$,
      this.licenseFacade.featureItemLibraryNew$,
      this.itemManagerFacade.selectedFavorite$.pipe(filter((selectedFavourite) => !!selectedFavourite)),
      this.licenseFacade.featureImproveFavorites$,
    ]).pipe(
      takeUntil(this.unsubscribe$),
      //anything over 6 observables in a combine latest needs to be typed
      map(
        ([isUKLicense, isTopazDiscoveryNAMechEnabled, isItemLibraryNew, selectedFavorite, isImproveFavoritesEnabled]: [
          boolean,
          boolean,
          boolean,
          FavoriteViewModel,
          boolean
        ]) => {
          return this.getContentProviders(
            isUKLicense,
            isTopazDiscoveryNAMechEnabled,
            isItemLibraryNew,
            selectedFavorite.industry,
            !isImproveFavoritesEnabled
          );
        }
      )
    );

    this.libraryContentProviders$ = combineLatest([
      this.licenseFacade.isUkLicenseFlag$,
      this.licenseFacade.featureDevTopazDiscoveryNAMech$,
      this.licenseFacade.featureItemLibraryNew$,
      this.estimatesFacade.selectedEstimate$.pipe(filter((estimate) => !!estimate)),
    ]).pipe(
      takeUntil(this.unsubscribe$),
      map(([isUKLicense, isTopazDiscoveryNAMechEnabled, isItemLibraryNew, selectedEstimate]: [boolean, boolean, boolean, Estimate]) => {
        return this.getContentProviders(isUKLicense, isTopazDiscoveryNAMechEnabled, isItemLibraryNew, selectedEstimate.industry, false);
      })
    );

    this.contentProviders$ = combineLatest([
      this.licenseFacade.isUkLicenseFlag$,
      this.licenseFacade.featureDevTopazDiscoveryNAMech$,
      this.licenseFacade.featureItemLibraryNew$,
      this.estimatesFacade.selectedEstimate$.pipe(filter((estimate) => !!estimate)),
    ]).pipe(
      takeUntil(this.unsubscribe$),
      map(([isUKLicense, isTopazDiscoveryNAMechEnabled, isItemLibraryNew, selectedEstimate]: [boolean, boolean, boolean, Estimate]) => {
        return this.getContentProviders(isUKLicense, isTopazDiscoveryNAMechEnabled, isItemLibraryNew, selectedEstimate.industry);
      })
    );
  }

  private getContentProviders(
    isUKLicense: boolean,
    isTopazDiscoveryNAMechEnabled: boolean,
    isItemLibraryNew: boolean,
    industry: DiscriminatorIndustry,
    includeAssemblies = true
  ) {
    const contentProviders: ContentProvider[] = [];
    if (isUKLicense) {
      if (industry === DiscriminatorIndustry.Electrical) {
        contentProviders.push(this.dicoveryUKElectricalProvider);
      }
      if (industry === DiscriminatorIndustry.Mechanical) {
        contentProviders.push(this.discoveryUKMechanicalProvider);
      }

      if (includeAssemblies) {
        if (industry === DiscriminatorIndustry.Electrical) {
          contentProviders.push(this.workbenchAssembliesElectricalContentProvider);
          contentProviders.push(this.assembliesUKElectricalProvider);
        }
        if (industry === DiscriminatorIndustry.Mechanical) {
          contentProviders.push(this.workbenchAssembliesMechanicalContentProvider);
          contentProviders.push(this.assembliesUKMechanicalProvider);
        }
      }
    } else if (industry === DiscriminatorIndustry.Electrical) {
      contentProviders.push(this.discoveryNAElectricalProvider);

      if (includeAssemblies) {
        contentProviders.push(this.assembliesNAProvider);
        contentProviders.push(this.workbenchAssembliesElectricalContentProvider);
      }
    } else {
      if (isTopazDiscoveryNAMechEnabled) {
        contentProviders.push(this.discoveryNAMechanicalProvider);
      } else {
        contentProviders.push(this.buildingDataProvider);
      }
    }

    contentProviders.push(isItemLibraryNew ? this.itemLibraryProvider : this.itemLibraryProviderOld);
    return contentProviders;
  }

  private getAssembliesContentProviders(
    customerRegion: string,
    isRootFoldersLoaded: boolean,
    estimateIndustry: DiscriminatorIndustry,
    isWorkbenchAssembliesEnabled: boolean,
    isFavoritesNewUXEnabled: boolean
  ) {
    const contentProviders: ContentProvider[] = [];
    const regionsIndustries = env.environment.workbenchRegionsIndustries;

    if (isFavoritesNewUXEnabled) {
      contentProviders.push(this.assembliesContentProvider);
    } else {
      if (
        estimateIndustry === DiscriminatorIndustry.Electrical &&
        (customerRegion === Discriminator.US || customerRegion === Discriminator.CA)
      ) {
        contentProviders.push(this.assembliesNAProvider);
      }

      if (customerRegion === Discriminator.UK) {
        if (estimateIndustry === DiscriminatorIndustry.Electrical) {
          contentProviders.push(this.assembliesUKElectricalProvider);
        } else if (estimateIndustry === DiscriminatorIndustry.Mechanical) {
          contentProviders.push(this.assembliesUKMechanicalProvider);
        }
      }
    }

    if (isWorkbenchAssembliesEnabled) {
      if (isFavoritesNewUXEnabled) {
        contentProviders.push(this.workbenchAssembliesContentProvider);
      } else {
        if (
          isRootFoldersLoaded &&
          this.regionsIndustriesHelper.checkIfSelectedRegionAndIndustriesAreSupported(
            regionsIndustries,
            customerRegion,
            [estimateIndustry]
          )
        ) {
          if (estimateIndustry === DiscriminatorIndustry.Electrical) {
            contentProviders.push(this.workbenchAssembliesElectricalContentProvider);
          }
          if (estimateIndustry === DiscriminatorIndustry.Mechanical) {
            contentProviders.push(this.workbenchAssembliesMechanicalContentProvider);
          }
        }
      }
    }

    return contentProviders;
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
