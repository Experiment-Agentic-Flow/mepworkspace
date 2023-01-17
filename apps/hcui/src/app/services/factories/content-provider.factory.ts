import { map, filter, takeUntil } from 'rxjs/operators';
import { Injectable, OnDestroy } from '@angular/core';
import { Observable, combineLatest, of, Subject } from 'rxjs';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import {
  ContentProvider,
  Discriminator,
  DiscriminatorIndustry,
  Region,
} from '@hcworkspace/data-models/estimate-models';
import { FavoriteViewModel } from '@hcworkspace/hcui/item-manager/model';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import {
  BuildingDataContentProvider,
  LuckinsContentProvider,
  LuckinsIghContentProvider,
  TopazUsElectricalContentProvider,
  TopazCaElectricalContentProvider,
  ItemLibraryContentProvider,
  FavoritesContentProvider,
  AssemblyFavoritesContentProvider,
  DiscoveryNAElectricalContentProvider,
  DiscoveryUKElectricalContentProvider,
  AssembliesContentProvider,
  AssemblyLibraryContentProvider,
  DiscoveryHvacRectangularProvider,
  DiscoveryHvacRoundProvider,
} from '@hcworkspace/hcui/content-providers/feature';
import { LicenseFacade } from '@hcworkspace/hcui/hcui-license/data-access';
import { ItemManagerFacade } from '@hcworkspace/hcui/item-manager/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';

@Injectable({
  providedIn: 'root',
})
export class ContentProviderFactory implements OnDestroy {
  readonly unsubscribe$ = new Subject();

  contentProviders$: Observable<ContentProvider[]>;
  favoritesContentProviders$: Observable<ContentProvider[]>;
  takeoffAssemblyFavoritesContentProviders$: Observable<ContentProvider[]>;
  favoriteItemsContentProviders$: Observable<ContentProvider[]>;
  hvacContentProviders$: Observable<ContentProvider[]>;
  assembliesContentProviders$: Observable<ContentProvider[]>;
  libraryContentProviders$: Observable<ContentProvider[]>;

  constructor(
    private licenseFacade: LicenseFacade,
    private estimatesFacade: EstimatesFacade,
    private appSettingsFacade: ApplicationSettingsFacade,
    private buildingDataProvider: BuildingDataContentProvider,
    private luckinsProvider: LuckinsContentProvider,
    private luckinsIghProvider: LuckinsIghContentProvider,
    private topazUsElectricalProvider: TopazUsElectricalContentProvider,
    private topazCaElectricalProvider: TopazCaElectricalContentProvider,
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

    this.assembliesContentProviders$ = this.licenseFacade.featureCraftTableAssembly$.pipe(
      takeUntil(this.unsubscribe$),
      map((isCraftTableAssembliesEnabled) => {
        return isCraftTableAssembliesEnabled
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
      this.appSettingsFacade.applicationSettings$.pipe(map((x) => x.region)),
      this.licenseFacade.featureTopazDiscovery$,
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
          region,
          isTopazDiscoveryEnabled,
          isCraftTableAssembliesEnabled,
          isImproveFavoritesEnabled,
        ]: [boolean, boolean, boolean, FavoriteViewModel, Region, boolean, boolean, boolean]) => {
          return this.getContentProviders(
            isUKLicense,
            isTopazDiscoveryUkEnabled,
            isCHLicense,
            selectedFavorite.industry,
            region,
            isTopazDiscoveryEnabled,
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
      this.appSettingsFacade.applicationSettings$.pipe(map((x) => x.region)),
      this.licenseFacade.featureTopazDiscovery$,
    ]).pipe(
      takeUntil(this.unsubscribe$),
      map(
        ([isUKLicense, isTopazDiscoveryUKEnabled, isCHLicense, selectedEstimate, region, isTopazDiscoveryEnabled]: [
          boolean,
          boolean,
          boolean,
          Estimate,
          Region,
          boolean
        ]) => {
          return this.getContentProviders(
            isUKLicense,
            isTopazDiscoveryUKEnabled,
            isCHLicense,
            selectedEstimate.industry,
            region,
            isTopazDiscoveryEnabled,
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
      this.appSettingsFacade.applicationSettings$.pipe(map((x) => x.region)),
      this.licenseFacade.featureTopazDiscovery$,
      this.licenseFacade.featureCraftTableAssembly$,
    ]).pipe(
      takeUntil(this.unsubscribe$),
      map(
        ([
          isUKLicense,
          isTopazDiscoveryUKEnabled,
          isCHLicense,
          selectedEstimate,
          region,
          isTopazDiscoveryEnabled,
          isCraftTableAssembliesEnabled,
        ]: [boolean, boolean, boolean, Estimate, Region, boolean, boolean]) => {
          return this.getContentProviders(
            isUKLicense,
            isTopazDiscoveryUKEnabled,
            isCHLicense,
            selectedEstimate.industry,
            region,
            isTopazDiscoveryEnabled,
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
    region: string,
    isTopazDiscoveryEnabled: boolean,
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
      if (isTopazDiscoveryEnabled) {
        contentProviders.push(this.discoveryNAElectricalProvider);
      } else if (region === Discriminator.CA) {
        contentProviders.push(this.topazCaElectricalProvider);
      } else if (region === Discriminator.US) {
        contentProviders.push(this.topazUsElectricalProvider);
      }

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
