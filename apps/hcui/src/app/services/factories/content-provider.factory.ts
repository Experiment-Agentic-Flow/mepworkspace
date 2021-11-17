import { map, filter } from 'rxjs/operators';
import { Injectable } from '@angular/core';
import { Observable, combineLatest, of } from 'rxjs';
import { EstimatesFacade } from '@hcworkspace/shared/estimates/data-access';
import { ContentProvider, Discriminator, DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';
import {
  AssembliesContentProvider,
  BuildingDataContentProvider,
  LuckinsContentProvider,
  LuckinsIghContentProvider,
  TopazUsElectricalContentProvider,
  TopazCaElectricalContentProvider,
  ItemLibraryContentProvider,
  FavoritesContentProvider,
  AssemblyAddItemFavoritesContentProvider,
  DiscoveryNAElectricalContentProvider,
  DiscoveryAssembliesContentProvider,
} from '@hcworkspace/hcui/content-providers/feature';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { ItemManagerFacade } from '@hcworkspace/hcui/item-manager/data-access';

@Injectable({
  providedIn: 'root',
})
export class ContentProviderFactory {
  contentProviders$: Observable<ContentProvider[]>;
  favoritesContentProviders$: Observable<ContentProvider[]>;
  assemblyAddItemFavoritesContentProviders$: Observable<ContentProvider[]>;
  favoriteItemsContentProviders$: Observable<ContentProvider[]>;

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
    private itemLibraryProvider: ItemLibraryContentProvider,
    private assembliesProvider: AssembliesContentProvider,
    private favoritesContentProvider: FavoritesContentProvider,
    private itemManagerFacade: ItemManagerFacade,
    private assemblyAddItemFavoritesContentProvider: AssemblyAddItemFavoritesContentProvider,
    private discoveryAssembliesProvider: DiscoveryAssembliesContentProvider
  ) {
    this.favoritesContentProviders$ = of([this.favoritesContentProvider]);

    this.assemblyAddItemFavoritesContentProviders$ = of([this.assemblyAddItemFavoritesContentProvider]);

    this.favoriteItemsContentProviders$ = combineLatest([
      this.licenseFacade.isUkLicenseFlag$,
      this.licenseFacade.isCHLicenseFlag$,
      this.itemManagerFacade.selectedFavorite$.pipe(filter((selectedFavourite) => !!selectedFavourite)),
      this.appSettingsFacade.companySettings$.pipe(map((x) => x.region)),
      this.licenseFacade.featureAssemblies$,
      this.licenseFacade.featureTopazDiscovery$,
    ]).pipe(
      map(([isUKLicense, isCHLicense, selectedFavorite, region, isAssembliesEnabled, isTopazDiscoveryEnabled]) => {
        return this.getContentProviders(
          isUKLicense,
          isCHLicense,
          selectedFavorite.industry,
          -1,
          region,
          isAssembliesEnabled,
          isTopazDiscoveryEnabled
        );
      })
    );

    this.contentProviders$ = combineLatest([
      this.licenseFacade.isUkLicenseFlag$,
      this.licenseFacade.isCHLicenseFlag$,
      this.estimatesFacade.selectedEstimate$.pipe(filter((estimate) => !!estimate)),
      this.appSettingsFacade.companySettings$.pipe(map((x) => x.region)),
      this.licenseFacade.featureAssemblies$,
      this.licenseFacade.featureTopazDiscovery$,
    ]).pipe(
      map(([isUKLicense, isCHLicense, selectedEstimate, region, isAssembliesEnabled, isTopazDiscoveryEnabled]) => {
        return this.getContentProviders(
          isUKLicense,
          isCHLicense,
          selectedEstimate.industry,
          selectedEstimate.version,
          region,
          isAssembliesEnabled,
          isTopazDiscoveryEnabled
        );
      })
    );
  }

  private getContentProviders(
    isUKLicense: boolean,
    isCHLicense: boolean,
    industry,
    estimateVersion,
    region,
    isAssembliesEnabled,
    isTopazDiscoveryEnabled
  ) {
    const contentProviders: ContentProvider[] = [];
    if (isUKLicense) {
      contentProviders.push(this.luckinsProvider);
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

      if (isAssembliesEnabled && (estimateVersion === 2 || estimateVersion === -1)) {
        contentProviders.push(isTopazDiscoveryEnabled ? this.discoveryAssembliesProvider : this.assembliesProvider);
      }
    } else {
      contentProviders.push(this.buildingDataProvider);
    }

    contentProviders.push(this.itemLibraryProvider);
    return contentProviders;
  }
}
