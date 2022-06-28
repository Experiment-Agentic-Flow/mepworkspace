import { map, filter, takeUntil } from 'rxjs/operators';
import { Injectable } from '@angular/core';
import { Observable, combineLatest, of, Subject } from 'rxjs';
import { EstimatesFacade } from '@hcworkspace/shared/estimates/data-access';
import { ContentProvider, Discriminator, DiscriminatorIndustry, FavoriteViewModel, Region } from '@hcworkspace/data-models/estimate-models';
import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';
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
  AssembliesContentProvider,
  AssemblyLibraryContentProvider
} from '@hcworkspace/hcui/content-providers/feature';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { ItemManagerFacade } from '@hcworkspace/hcui/item-manager/data-access';

@Injectable({
  providedIn: 'root',
})
export class ContentProviderFactory {
  contentProviders$: Observable<ContentProvider[]>;
  favoritesContentProviders$: Observable<ContentProvider[]>;
  takeoffAssemblyFavoritesContentProviders$: Observable<ContentProvider[]>;
  favoriteItemsContentProviders$: Observable<ContentProvider[]>;
  assembliesContentProviders$: Observable<ContentProvider[]>;
  favoritesAssembliesContentProviders$: Observable<ContentProvider[]>;
  private unsubscribe$ = new Subject();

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
    private favoritesContentProvider: FavoritesContentProvider,
    private itemManagerFacade: ItemManagerFacade,
    private assemblyFavoritesContentProvider: AssemblyFavoritesContentProvider,
    private assembliesProvider: AssembliesContentProvider,
    private assemblyLibraryProvider: AssemblyLibraryContentProvider
  ) {
    this.favoritesContentProviders$ = of([this.favoritesContentProvider]);
    this.assembliesContentProviders$ = this.licenseFacade.featureCraftTableAssembly$.pipe(
      takeUntil(this.unsubscribe$),
      map((isCraftTableAssembliesEnabled) => {
        return isCraftTableAssembliesEnabled ? [this.assembliesProvider,this.assemblyLibraryProvider] : [this.assembliesProvider];
      })
    );
    
    this.favoritesAssembliesContentProviders$ = this.licenseFacade.featureCraftTableAssembly$.pipe(
      takeUntil(this.unsubscribe$),
      map((isCraftTableAssembliesEnabled) => {
        return isCraftTableAssembliesEnabled ? [this.assembliesProvider,this.assemblyLibraryProvider] : [this.assembliesProvider];
      })
    );
   
    this.takeoffAssemblyFavoritesContentProviders$ = of([this.assemblyFavoritesContentProvider]);

    this.favoriteItemsContentProviders$ = combineLatest([
      this.licenseFacade.isUkLicenseFlag$,
      this.licenseFacade.isCHLicenseFlag$,
      this.itemManagerFacade.selectedFavorite$.pipe(filter((selectedFavourite) => !!selectedFavourite)),
      this.appSettingsFacade.companySettings$.pipe(map((x) => x.region)),
      this.licenseFacade.featureTopazDiscovery$,
      this.licenseFacade.featureCraftTableAssembly$,
      this.licenseFacade.featureImproveFavorites$
    ]).pipe(
      takeUntil(this.unsubscribe$),
      //anything over 6 observables in a combine latest needs to be typed
      map(([isUKLicense, isCHLicense, selectedFavorite, region, isTopazDiscoveryEnabled, isCraftTableAssembliesEnabled, isImproveFavoritesEnabled]:
        [boolean,boolean,FavoriteViewModel,Region,boolean,boolean,boolean]) => {
        return this.getContentProviders(
          isUKLicense,
          isCHLicense,
          selectedFavorite.industry,
          -1,
          region,
          isTopazDiscoveryEnabled,
          isCraftTableAssembliesEnabled,
          !isImproveFavoritesEnabled
        );
      })
    );

    this.contentProviders$ = combineLatest([
      this.licenseFacade.isUkLicenseFlag$,
      this.licenseFacade.isCHLicenseFlag$,
      this.estimatesFacade.selectedEstimate$.pipe(filter((estimate) => !!estimate)),
      this.appSettingsFacade.companySettings$.pipe(map((x) => x.region)),
      this.licenseFacade.featureTopazDiscovery$,
      this.licenseFacade.featureCraftTableAssembly$
    ]).pipe(
      takeUntil(this.unsubscribe$),
      map(([isUKLicense, isCHLicense, selectedEstimate, region, isTopazDiscoveryEnabled,isCraftTableAssembliesEnabled]) => {
        return this.getContentProviders(
          isUKLicense,
          isCHLicense,
          selectedEstimate.industry,
          selectedEstimate.version,
          region,
          isTopazDiscoveryEnabled,
          isCraftTableAssembliesEnabled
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
    isTopazDiscoveryEnabled, 
    isCraftTableAssembliesEnabled,
    includeAssemblies = true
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

      if (includeAssemblies){
        if ((estimateVersion === 2 || estimateVersion === -1)) {
          contentProviders.push(this.assembliesProvider);
          if (isCraftTableAssembliesEnabled){
            contentProviders.push(this.assemblyLibraryProvider);
          }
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
