import { TestBed } from '@angular/core/testing';
import { ContentProviderFactory } from './content-provider.factory';
import { of } from 'rxjs';
import {
  Catalog,
  ContentProvider,
  Discriminator,
  DiscriminatorIndustry,
} from '@hcworkspace/data-models/estimate-models';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';
import {
  AssembliesContentProvider,
  AssemblyAddItemFavoritesContentProvider,
  BuildingDataContentProvider,
  DiscoveryAssembliesContentProvider,
  DiscoveryNAElectricalContentProvider,
  FavoritesContentProvider,
  ItemLibraryContentProvider,
  LuckinsContentProvider,
  LuckinsIghContentProvider,
  TopazCaElectricalContentProvider,
  TopazUsElectricalContentProvider,
} from '@hcworkspace/hcui/content-providers/feature';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { ItemManagerFacade, itemManagerReducer } from '@hcworkspace/hcui/item-manager/data-access';

describe('ContentProviderFactory ', () => {
  let mockItemLibraryContentProvider;

  beforeEach(() => {
    const licenseFacadeStub = {
      featureItemManager$: of(true),
    };
    const appSettingsFacadeStub = {
      companySettings$: of(<any>{}),
    };
    const luckinsContentProvider = {};
    const luckinsIghContentProvider = {};
    const buildingDataContentProvider = {};
    const topazUsEleContentProvider = {};
    const topazCaEleContentProvider = {};
    const itemLibraryContentProvider = {};
    const discoveryNAElectricalProvider = {};
    const discoveryAssembliesContentProvider = {};
    const estimateFacade = {
      selectedEstimate$: of(<any>{}),
    };
    const itemManagerFacade = {
      selectedFavorite$: of(<any>{}),
    };
    const assembliesContentProvider = {};
    const favoritesContentProvider = {};
    const assemblyAddItemFavoritesContentProvider = {};

    TestBed.configureTestingModule({
      providers: [
        ContentProviderFactory,
        { provide: EstimatesFacade, useFactory: () => estimateFacade },
        { provide: ItemManagerFacade, useFactory: () => itemManagerFacade },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
        { provide: ApplicationSettingsFacade, useFactory: () => appSettingsFacadeStub },
        { provide: LuckinsContentProvider, useFactory: () => luckinsContentProvider },
        { provide: LuckinsIghContentProvider, useFactory: () => luckinsIghContentProvider },
        { provide: BuildingDataContentProvider, useFactory: () => buildingDataContentProvider },
        { provide: TopazUsElectricalContentProvider, useFactory: () => topazUsEleContentProvider },
        { provide: TopazCaElectricalContentProvider, useFactory: () => topazCaEleContentProvider },
        { provide: ItemLibraryContentProvider, useFactory: () => itemLibraryContentProvider },
        { provide: AssembliesContentProvider, useFactory: () => assembliesContentProvider },
        { provide: FavoritesContentProvider, useFactory: () => favoritesContentProvider },
        { provide: AssemblyAddItemFavoritesContentProvider, useFactory: () => assemblyAddItemFavoritesContentProvider },
        { provide: DiscoveryNAElectricalContentProvider, useFactory: () => discoveryNAElectricalProvider },
        { provide: DiscoveryAssembliesContentProvider, useFactory: () => discoveryAssembliesContentProvider },
      ],
    });

    mockItemLibraryContentProvider = TestBed.inject(ItemLibraryContentProvider);
    mockItemLibraryContentProvider.providerName = 'Item Library';
  });

  it('should be created', () => {
    const subject = TestBed.inject(ContentProviderFactory);
    expect(subject).toBeTruthy();
  });

  describe('favoritesContentProviders$', () => {
    it('should return the Favorites content provider', () => {
      const favoritesContentProvider = TestBed.inject(FavoritesContentProvider);
      favoritesContentProvider.providerKey = 'favorites';

      const subject = TestBed.inject(ContentProviderFactory);

      let favoritesProviders;
      subject.favoritesContentProviders$.subscribe((providers) => (favoritesProviders = providers));

      expect(favoritesProviders).toEqual([favoritesContentProvider]);
    });
  });

  describe('assemblyAddItemFavoritesContentProviders$', () => {
    it('should return the assembly add item favorites content providers', () => {
      const assemblyAddItemFavoritesContentProvider = TestBed.inject(AssemblyAddItemFavoritesContentProvider);
      assemblyAddItemFavoritesContentProvider.providerKey = 'favorites';

      const subject = TestBed.inject(ContentProviderFactory);

      let favoritesProviders;
      subject.assemblyAddItemFavoritesContentProviders$.subscribe((providers) => (favoritesProviders = providers));

      expect(favoritesProviders).toEqual([assemblyAddItemFavoritesContentProvider]);
    });
  });

  describe('contentProviders$', () => {
    it('should ALWAYS return the Luckins provider and Item Library Provider when the license is UK', () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.isUkLicenseFlag$ = of(true);
      licenseFacade.isCHLicenseFlag$ = of(false);
      licenseFacade.featureAssemblies$ = of(false);
      licenseFacade.featureTopazDiscovery$ = of(false);

      const luckinsContentProvider = TestBed.inject(LuckinsContentProvider);
      luckinsContentProvider.providerKey = 'Luckins';

      const estimateFacade = TestBed.inject(EstimatesFacade);
      estimateFacade.selectedEstimate$ = of(<any>{ industry: DiscriminatorIndustry.Electrical });

      const subject = TestBed.inject(ContentProviderFactory);

      // Act
      let allProviders;
      subject.contentProviders$.subscribe((providers) => (allProviders = providers));

      // Assert
      expect(allProviders).toEqual([luckinsContentProvider, mockItemLibraryContentProvider]);
    });

    it('should ALWAYS return the Luckins IGH provider and Item Library Provider when the license is Swiss', () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.isCHLicenseFlag$ = of(true);
      licenseFacade.featureAssemblies$ = of(false);
      licenseFacade.featureTopazDiscovery$ = of(false);

      const luckinsIghContentProvider = TestBed.inject(LuckinsIghContentProvider);
      luckinsIghContentProvider.providerKey = 'LuckinsIgh';

      const estimateFacade = TestBed.inject(EstimatesFacade);
      estimateFacade.selectedEstimate$ = of(<any>{ industry: DiscriminatorIndustry.Electrical });

      const subject = TestBed.inject(ContentProviderFactory);

      // Act
      let providers;
      subject.contentProviders$.subscribe((p) => (providers = p));

      // Assert
      expect(providers).toEqual([luckinsIghContentProvider, mockItemLibraryContentProvider]);
    });

    it('should return the Topaz Electrical (CA) provider and Item Library Provider when the when the license is non-eu and the estimate industry is Electrical', () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.isCHLicenseFlag$ = of(false);
      licenseFacade.featureAssemblies$ = of(false);
      licenseFacade.featureTopazDiscovery$ = of(false);

      const appSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      appSettingsFacade.companySettings$ = of(<any>{ region: Discriminator.CA });

      const estimateFacade = TestBed.inject(EstimatesFacade);
      estimateFacade.selectedEstimate$ = of(<any>{ industry: DiscriminatorIndustry.Electrical });

      const topazElecContentProvider = TestBed.inject(TopazCaElectricalContentProvider);
      topazElecContentProvider.providerKey = 'Topaz Electrical (CA)';

      const subject = TestBed.inject(ContentProviderFactory);

      // Act
      let provider;
      subject.contentProviders$.subscribe((p) => (provider = p));

      // Assert
      expect(provider).toEqual([topazElecContentProvider, mockItemLibraryContentProvider]);
    });

    it('should return the Topaz Electrical (US) provider  and Item Library Provider when the when the license is non-eu and the estimate industry is Electrical', () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.isCHLicenseFlag$ = of(false);
      licenseFacade.featureAssemblies$ = of(false);
      licenseFacade.featureTopazDiscovery$ = of(false);

      const appSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      appSettingsFacade.companySettings$ = of(<any>{ region: Discriminator.US });

      const estimateFacade = TestBed.inject(EstimatesFacade);
      estimateFacade.selectedEstimate$ = of(<any>{ industry: DiscriminatorIndustry.Electrical });

      const topazElecContentProvider = TestBed.inject(TopazUsElectricalContentProvider);
      topazElecContentProvider.providerKey = 'Topaz Electrical (US)';

      const subject = TestBed.inject(ContentProviderFactory);

      // Act
      let provider;
      subject.contentProviders$.subscribe((p) => (provider = p));

      // Assert
      expect(provider).toEqual([topazElecContentProvider, mockItemLibraryContentProvider]);
    });

    it('should return the Discovery NA Electrical provider  and Item Library Provider when the when the license is non-eu and the estimate industry is Electrical', () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.isCHLicenseFlag$ = of(false);
      licenseFacade.featureAssemblies$ = of(false);
      licenseFacade.featureTopazDiscovery$ = of(true);

      const appSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      appSettingsFacade.companySettings$ = of(<any>{ region: Discriminator.US });

      const estimateFacade = TestBed.inject(EstimatesFacade);
      estimateFacade.selectedEstimate$ = of(<any>{ industry: DiscriminatorIndustry.Electrical });

      const discoveryNAElectricalProvider = TestBed.inject(DiscoveryNAElectricalContentProvider);
      discoveryNAElectricalProvider.providerKey = 'Discovery NA Electrical';

      const subject = TestBed.inject(ContentProviderFactory);

      // Act
      let provider;
      subject.contentProviders$.subscribe((p) => (provider = p));

      // Assert
      expect(provider).toEqual([discoveryNAElectricalProvider, mockItemLibraryContentProvider]);
    });

    it('should return the Building Data provider and Item Library Provider when the license is non-eu and the estimate industry is Mechanical', () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.isCHLicenseFlag$ = of(false);
      licenseFacade.featureAssemblies$ = of(false);
      licenseFacade.featureTopazDiscovery$ = of(false);

      const buildingDataContentProvider = TestBed.inject(BuildingDataContentProvider);
      buildingDataContentProvider.providerKey = Catalog.BuildingData;
      const subject = TestBed.inject(ContentProviderFactory);

      // Act
      let provider;
      subject.contentProviders$.subscribe((p) => (provider = p));

      // Assert
      expect(provider).toEqual([buildingDataContentProvider, mockItemLibraryContentProvider]);
    });

    describe('Assemblies Provider', () => {
      it('should be included when the TruEst_Assemblies feature is enabled & the selected estimate industry is Electrical and version is 2', () => {
        const licenseFacade = TestBed.inject(LicenseFacade);
        licenseFacade.isUkLicenseFlag$ = of(false);
        licenseFacade.isCHLicenseFlag$ = of(false);
        licenseFacade.featureAssemblies$ = of(true);
        licenseFacade.featureTopazDiscovery$ = of(false);

        const estimateFacade = TestBed.inject(EstimatesFacade);
        estimateFacade.selectedEstimate$ = of(<any>{ industry: DiscriminatorIndustry.Electrical, version: 2 });

        const assembliesContentProvider = TestBed.inject(AssembliesContentProvider);
        assembliesContentProvider.providerKey = Catalog.Assemblies;
        const subject = TestBed.inject(ContentProviderFactory);

        // Act
        let providers: ContentProvider[];
        subject.contentProviders$.subscribe((p) => (providers = p));

        // Assert
        expect(providers.find((p) => p.providerKey === Catalog.Assemblies)).toBeTruthy();
      });

      it('should NOT be included when the selected estimate version is undefined', () => {
        const licenseFacade = TestBed.inject(LicenseFacade);
        licenseFacade.isUkLicenseFlag$ = of(false);
        licenseFacade.isCHLicenseFlag$ = of(false);
        licenseFacade.featureAssemblies$ = of(true);
        licenseFacade.featureTopazDiscovery$ = of(false);

        const estimateFacade = TestBed.inject(EstimatesFacade);
        estimateFacade.selectedEstimate$ = of(<any>{ industry: DiscriminatorIndustry.Electrical });

        const assembliesContentProvider = TestBed.inject(AssembliesContentProvider);
        assembliesContentProvider.providerKey = Catalog.Assemblies;
        const subject = TestBed.inject(ContentProviderFactory);

        // Act
        let providers: ContentProvider[];
        subject.contentProviders$.subscribe((p) => (providers = p));

        // Assert
        expect(providers.find((p) => p.providerKey === Catalog.Assemblies)).toBeFalsy();
      });

      it('should NOT be included when the selected estimate industry is NOT Electrical', () => {
        const licenseFacade = TestBed.inject(LicenseFacade);
        licenseFacade.isUkLicenseFlag$ = of(false);
        licenseFacade.isCHLicenseFlag$ = of(false);
        licenseFacade.featureAssemblies$ = of(true);
        licenseFacade.featureTopazDiscovery$ = of(false);

        const estimateFacade = TestBed.inject(EstimatesFacade);
        estimateFacade.selectedEstimate$ = of(<any>{ industry: DiscriminatorIndustry.Mechanical, version: 2 });

        const assembliesContentProvider = TestBed.inject(AssembliesContentProvider);
        assembliesContentProvider.providerKey = Catalog.Assemblies;
        const subject = TestBed.inject(ContentProviderFactory);

        // Act
        let providers: ContentProvider[];
        subject.contentProviders$.subscribe((p) => (providers = p));

        // Assert
        expect(providers.find((p) => p.providerKey === Catalog.Assemblies)).toBeFalsy();
      });

      it('should NOT be included when the region is UK', () => {
        const licenseFacade = TestBed.inject(LicenseFacade);
        licenseFacade.isUkLicenseFlag$ = of(true);
        licenseFacade.isCHLicenseFlag$ = of(false);
        licenseFacade.featureAssemblies$ = of(true);
        licenseFacade.featureTopazDiscovery$ = of(false);

        const estimateFacade = TestBed.inject(EstimatesFacade);
        estimateFacade.selectedEstimate$ = of(<any>{ industry: DiscriminatorIndustry.Electrical, version: 2 });

        const assembliesContentProvider = TestBed.inject(AssembliesContentProvider);
        assembliesContentProvider.providerKey = Catalog.Assemblies;
        const subject = TestBed.inject(ContentProviderFactory);

        // Act
        let providers: ContentProvider[];
        subject.contentProviders$.subscribe((p) => (providers = p));

        // Assert
        expect(providers.find((p) => p.providerKey === Catalog.Assemblies)).toBeFalsy();
      });

      it('should NOT be included when the region is CH', () => {
        const licenseFacade = TestBed.inject(LicenseFacade);
        licenseFacade.isUkLicenseFlag$ = of(false);
        licenseFacade.isCHLicenseFlag$ = of(true);
        licenseFacade.featureAssemblies$ = of(true);
        licenseFacade.featureTopazDiscovery$ = of(false);

        const estimateFacade = TestBed.inject(EstimatesFacade);
        estimateFacade.selectedEstimate$ = of(<any>{ industry: DiscriminatorIndustry.Electrical, version: 2 });

        const assembliesContentProvider = TestBed.inject(AssembliesContentProvider);
        assembliesContentProvider.providerKey = Catalog.Assemblies;
        const subject = TestBed.inject(ContentProviderFactory);

        // Act
        let providers: ContentProvider[];
        subject.contentProviders$.subscribe((p) => (providers = p));

        // Assert
        expect(providers.find((p) => p.providerKey === Catalog.Assemblies)).toBeFalsy();
      });

      it('should NOT be included when the TruEst_Assemblies feature is disabled', () => {
        const licenseFacade = TestBed.inject(LicenseFacade);
        licenseFacade.isUkLicenseFlag$ = of(false);
        licenseFacade.isCHLicenseFlag$ = of(false);
        licenseFacade.featureAssemblies$ = of(false);
        licenseFacade.featureTopazDiscovery$ = of(false);

        const estimateFacade = TestBed.inject(EstimatesFacade);
        estimateFacade.selectedEstimate$ = of(<any>{ industry: DiscriminatorIndustry.Electrical, version: 2 });

        const assembliesContentProvider = TestBed.inject(AssembliesContentProvider);
        assembliesContentProvider.providerKey = Catalog.Assemblies;
        const subject = TestBed.inject(ContentProviderFactory);

        // Act
        let providers: ContentProvider[];
        subject.contentProviders$.subscribe((p) => (providers = p));

        // Assert
        expect(providers.find((p) => p.providerKey === Catalog.Assemblies)).toBeFalsy();
      });
    });
  });

  describe('favoriteItemsContentProviders$', () => {
    it('should ALWAYS return the Luckins provider and Item Library Provider when the license is UK', () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.isUkLicenseFlag$ = of(true);
      licenseFacade.isCHLicenseFlag$ = of(false);
      licenseFacade.featureAssemblies$ = of(false);
      licenseFacade.featureTopazDiscovery$ = of(false);

      const luckinsContentProvider = TestBed.inject(LuckinsContentProvider);
      luckinsContentProvider.providerKey = 'Luckins';

      const estimateFacade = TestBed.inject(EstimatesFacade);
      estimateFacade.selectedEstimate$ = of(<any>{ industry: DiscriminatorIndustry.Electrical });

      const subject = TestBed.inject(ContentProviderFactory);

      // Act
      let allProviders;
      subject.favoriteItemsContentProviders$.subscribe((providers) => (allProviders = providers));

      // Assert
      expect(allProviders).toEqual([luckinsContentProvider, mockItemLibraryContentProvider]);
    });

    it('should ALWAYS return the Luckins IGH provider and Item Library Provider when the license is Swiss', () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.isCHLicenseFlag$ = of(true);
      licenseFacade.featureAssemblies$ = of(false);
      licenseFacade.featureTopazDiscovery$ = of(false);

      const luckinsIghContentProvider = TestBed.inject(LuckinsIghContentProvider);
      luckinsIghContentProvider.providerKey = 'LuckinsIgh';

      const estimateFacade = TestBed.inject(EstimatesFacade);
      estimateFacade.selectedEstimate$ = of(<any>{ industry: DiscriminatorIndustry.Electrical });

      const subject = TestBed.inject(ContentProviderFactory);

      // Act
      let providers;
      subject.favoriteItemsContentProviders$.subscribe((p) => (providers = p));

      // Assert
      expect(providers).toEqual([luckinsIghContentProvider, mockItemLibraryContentProvider]);
    });

    it('should return the Topaz Electrical (CA) provider and Item Library Provider when the when the license is non-eu and the selected Favorite industry is Electrical', () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.isCHLicenseFlag$ = of(false);
      licenseFacade.featureAssemblies$ = of(false);
      licenseFacade.featureTopazDiscovery$ = of(false);

      const appSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      appSettingsFacade.companySettings$ = of(<any>{ region: Discriminator.CA });

      const itemManagerFacade = TestBed.inject(ItemManagerFacade);
      itemManagerFacade.selectedFavorite$ = of(<any>{ industry: DiscriminatorIndustry.Electrical });

      const topazElecContentProvider = TestBed.inject(TopazCaElectricalContentProvider);
      topazElecContentProvider.providerKey = 'Topaz Electrical (CA)';

      const subject = TestBed.inject(ContentProviderFactory);

      // Act
      let provider;
      subject.favoriteItemsContentProviders$.subscribe((p) => (provider = p));

      // Assert
      expect(provider).toEqual([topazElecContentProvider, mockItemLibraryContentProvider]);
    });

    it('should return the Topaz Electrical (US) provider  and Item Library Provider when the when the license is non-eu and the selected Favorite industry is Electrical', () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.isCHLicenseFlag$ = of(false);
      licenseFacade.featureAssemblies$ = of(false);
      licenseFacade.featureTopazDiscovery$ = of(false);

      const appSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      appSettingsFacade.companySettings$ = of(<any>{ region: Discriminator.US });

      const itemManagerFacade = TestBed.inject(ItemManagerFacade);
      itemManagerFacade.selectedFavorite$ = of(<any>{ industry: DiscriminatorIndustry.Electrical });

      const topazElecContentProvider = TestBed.inject(TopazUsElectricalContentProvider);
      topazElecContentProvider.providerKey = 'Topaz Electrical (US)';

      const subject = TestBed.inject(ContentProviderFactory);

      // Act
      let provider;
      subject.favoriteItemsContentProviders$.subscribe((p) => (provider = p));

      // Assert
      expect(provider).toEqual([topazElecContentProvider, mockItemLibraryContentProvider]);
    });

    it('should return the Discovery NA Electrical provider and Item Library Provider when the when the license is non-eu and the selected Favorite industry is Electrical', () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.isCHLicenseFlag$ = of(false);
      licenseFacade.featureAssemblies$ = of(false);
      licenseFacade.featureTopazDiscovery$ = of(true);

      const appSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      appSettingsFacade.companySettings$ = of(<any>{ region: Discriminator.US });

      const itemManagerFacade = TestBed.inject(ItemManagerFacade);
      itemManagerFacade.selectedFavorite$ = of(<any>{ industry: DiscriminatorIndustry.Electrical });

      const discoveryNAElectricalProvider = TestBed.inject(DiscoveryNAElectricalContentProvider);
      discoveryNAElectricalProvider.providerKey = 'Discovery NA Electrical';

      const subject = TestBed.inject(ContentProviderFactory);

      // Act
      let provider;
      subject.favoriteItemsContentProviders$.subscribe((p) => (provider = p));

      // Assert
      expect(provider).toEqual([discoveryNAElectricalProvider, mockItemLibraryContentProvider]);
    });

    it('should return the Building Data provider and Item Library Provider when the license is non-eu and the selected Favorite industry is Mechanical', () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.isCHLicenseFlag$ = of(false);
      licenseFacade.featureAssemblies$ = of(false);
      licenseFacade.featureTopazDiscovery$ = of(false);

      const itemManagerFacade = TestBed.inject(ItemManagerFacade);
      itemManagerFacade.selectedFavorite$ = of(<any>{ industry: DiscriminatorIndustry.Mechanical });

      const buildingDataContentProvider = TestBed.inject(BuildingDataContentProvider);
      buildingDataContentProvider.providerKey = Catalog.BuildingData;
      const subject = TestBed.inject(ContentProviderFactory);

      // Act
      let provider;
      subject.favoriteItemsContentProviders$.subscribe((p) => (provider = p));

      // Assert
      expect(provider).toEqual([buildingDataContentProvider, mockItemLibraryContentProvider]);
    });

    describe('Assemblies Provider', () => {
      it('should be included when the TruEst_Assemblies feature is enabled & the selected Favorite industry is Electrical', () => {
        const licenseFacade = TestBed.inject(LicenseFacade);
        licenseFacade.isUkLicenseFlag$ = of(false);
        licenseFacade.isCHLicenseFlag$ = of(false);
        licenseFacade.featureAssemblies$ = of(true);
        licenseFacade.featureTopazDiscovery$ = of(false);

        const itemManagerFacade = TestBed.inject(ItemManagerFacade);
        itemManagerFacade.selectedFavorite$ = of(<any>{ industry: DiscriminatorIndustry.Electrical });

        const assembliesContentProvider = TestBed.inject(AssembliesContentProvider);
        assembliesContentProvider.providerKey = Catalog.Assemblies;
        const subject = TestBed.inject(ContentProviderFactory);

        // Act
        let providers: ContentProvider[];
        subject.favoriteItemsContentProviders$.subscribe((p) => (providers = p));

        // Assert
        expect(providers.find((p) => p.providerKey === Catalog.Assemblies)).toBeTruthy();
      });

      it('should NOT be included when the selected favorite industry is NOT Electrical', () => {
        const licenseFacade = TestBed.inject(LicenseFacade);
        licenseFacade.isUkLicenseFlag$ = of(false);
        licenseFacade.isCHLicenseFlag$ = of(false);
        licenseFacade.featureAssemblies$ = of(true);
        licenseFacade.featureTopazDiscovery$ = of(false);

        const itemManagerFacade = TestBed.inject(ItemManagerFacade);
        itemManagerFacade.selectedFavorite$ = of(<any>{ industry: DiscriminatorIndustry.Mechanical });

        const assembliesContentProvider = TestBed.inject(AssembliesContentProvider);
        assembliesContentProvider.providerKey = Catalog.Assemblies;
        const subject = TestBed.inject(ContentProviderFactory);

        // Act
        let providers: ContentProvider[];
        subject.favoriteItemsContentProviders$.subscribe((p) => (providers = p));

        // Assert
        expect(providers.find((p) => p.providerKey === Catalog.Assemblies)).toBeFalsy();
      });

      it('should NOT be included when the region is UK', () => {
        const licenseFacade = TestBed.inject(LicenseFacade);
        licenseFacade.isUkLicenseFlag$ = of(true);
        licenseFacade.isCHLicenseFlag$ = of(false);
        licenseFacade.featureAssemblies$ = of(true);
        licenseFacade.featureTopazDiscovery$ = of(false);

        const itemManagerFacade = TestBed.inject(ItemManagerFacade);
        itemManagerFacade.selectedFavorite$ = of(<any>{ industry: DiscriminatorIndustry.Mechanical });

        const assembliesContentProvider = TestBed.inject(AssembliesContentProvider);
        assembliesContentProvider.providerKey = Catalog.Assemblies;
        const subject = TestBed.inject(ContentProviderFactory);

        // Act
        let providers: ContentProvider[];
        subject.favoriteItemsContentProviders$.subscribe((p) => (providers = p));

        // Assert
        expect(providers.find((p) => p.providerKey === Catalog.Assemblies)).toBeFalsy();
      });

      it('should NOT be included when the region is CH', () => {
        const licenseFacade = TestBed.inject(LicenseFacade);
        licenseFacade.isUkLicenseFlag$ = of(false);
        licenseFacade.isCHLicenseFlag$ = of(true);
        licenseFacade.featureAssemblies$ = of(true);
        licenseFacade.featureTopazDiscovery$ = of(false);

        const itemManagerFacade = TestBed.inject(ItemManagerFacade);
        itemManagerFacade.selectedFavorite$ = of(<any>{ industry: DiscriminatorIndustry.Electrical });

        const assembliesContentProvider = TestBed.inject(AssembliesContentProvider);
        assembliesContentProvider.providerKey = Catalog.Assemblies;
        const subject = TestBed.inject(ContentProviderFactory);

        // Act
        let providers: ContentProvider[];
        subject.favoriteItemsContentProviders$.subscribe((p) => (providers = p));

        // Assert
        expect(providers.find((p) => p.providerKey === Catalog.Assemblies)).toBeFalsy();
      });

      it('should NOT be included when the TruEst_Assemblies feature is disabled', () => {
        const licenseFacade = TestBed.inject(LicenseFacade);
        licenseFacade.isUkLicenseFlag$ = of(false);
        licenseFacade.isCHLicenseFlag$ = of(false);
        licenseFacade.featureAssemblies$ = of(false);
        licenseFacade.featureTopazDiscovery$ = of(false);

        const itemManagerFacade = TestBed.inject(ItemManagerFacade);
        itemManagerFacade.selectedFavorite$ = of(<any>{ industry: DiscriminatorIndustry.Electrical });

        const assembliesContentProvider = TestBed.inject(AssembliesContentProvider);
        assembliesContentProvider.providerKey = Catalog.Assemblies;
        const subject = TestBed.inject(ContentProviderFactory);

        // Act
        let providers: ContentProvider[];
        subject.favoriteItemsContentProviders$.subscribe((p) => (providers = p));

        // Assert
        expect(providers.find((p) => p.providerKey === Catalog.Assemblies)).toBeFalsy();
      });
    });

    describe('Discovery Assemblies Provider', () => {
      it('should be included when the TruEst_Assemblies and TruEst_TopazDiscovery feature is enabled & the selected Favorite industry is Electrical', () => {
        const licenseFacade = TestBed.inject(LicenseFacade);
        licenseFacade.isUkLicenseFlag$ = of(false);
        licenseFacade.isCHLicenseFlag$ = of(false);
        licenseFacade.featureAssemblies$ = of(true);
        licenseFacade.featureTopazDiscovery$ = of(true);

        const itemManagerFacade = TestBed.inject(ItemManagerFacade);
        itemManagerFacade.selectedFavorite$ = of(<any>{ industry: DiscriminatorIndustry.Electrical });

        const discoveryAssembliesContentProvider = TestBed.inject(DiscoveryAssembliesContentProvider);
        discoveryAssembliesContentProvider.providerKey = 'discovery-assemblies';
        const subject = TestBed.inject(ContentProviderFactory);

        // Act
        let providers: ContentProvider[];
        subject.favoriteItemsContentProviders$.subscribe((p) => (providers = p));

        // Assert
        expect(providers.find((p) => p.providerKey === 'discovery-assemblies')).toBeTruthy();
      });

      it('should NOT be included when the selected favorite industry is NOT Electrical', () => {
        const licenseFacade = TestBed.inject(LicenseFacade);
        licenseFacade.isUkLicenseFlag$ = of(false);
        licenseFacade.isCHLicenseFlag$ = of(false);
        licenseFacade.featureAssemblies$ = of(true);
        licenseFacade.featureTopazDiscovery$ = of(true);

        const itemManagerFacade = TestBed.inject(ItemManagerFacade);
        itemManagerFacade.selectedFavorite$ = of(<any>{ industry: DiscriminatorIndustry.Mechanical });

        const discoveryAssembliesContentProvider = TestBed.inject(DiscoveryAssembliesContentProvider);
        discoveryAssembliesContentProvider.providerKey = 'discovery-assemblies';
        const subject = TestBed.inject(ContentProviderFactory);

        // Act
        let providers: ContentProvider[];
        subject.favoriteItemsContentProviders$.subscribe((p) => (providers = p));

        // Assert
        expect(providers.find((p) => p.providerKey === 'discovery-assemblies')).toBeFalsy();
      });

      it('should NOT be included when the region is UK', () => {
        const licenseFacade = TestBed.inject(LicenseFacade);
        licenseFacade.isUkLicenseFlag$ = of(true);
        licenseFacade.isCHLicenseFlag$ = of(false);
        licenseFacade.featureAssemblies$ = of(true);
        licenseFacade.featureTopazDiscovery$ = of(true);

        const itemManagerFacade = TestBed.inject(ItemManagerFacade);
        itemManagerFacade.selectedFavorite$ = of(<any>{ industry: DiscriminatorIndustry.Mechanical });

        const discoveryAssembliesContentProvider = TestBed.inject(DiscoveryAssembliesContentProvider);
        discoveryAssembliesContentProvider.providerKey = 'discovery-assemblies';
        const subject = TestBed.inject(ContentProviderFactory);

        // Act
        let providers: ContentProvider[];
        subject.favoriteItemsContentProviders$.subscribe((p) => (providers = p));

        // Assert
        expect(providers.find((p) => p.providerKey === 'discovery-assemblies')).toBeFalsy();
      });

      it('should NOT be included when the region is CH', () => {
        const licenseFacade = TestBed.inject(LicenseFacade);
        licenseFacade.isUkLicenseFlag$ = of(false);
        licenseFacade.isCHLicenseFlag$ = of(true);
        licenseFacade.featureAssemblies$ = of(true);
        licenseFacade.featureTopazDiscovery$ = of(true);

        const itemManagerFacade = TestBed.inject(ItemManagerFacade);
        itemManagerFacade.selectedFavorite$ = of(<any>{ industry: DiscriminatorIndustry.Electrical });

        const discoveryAssembliesContentProvider = TestBed.inject(DiscoveryAssembliesContentProvider);
        discoveryAssembliesContentProvider.providerKey = 'discovery-assemblies';
        const subject = TestBed.inject(ContentProviderFactory);

        // Act
        let providers: ContentProvider[];
        subject.favoriteItemsContentProviders$.subscribe((p) => (providers = p));

        // Assert
        expect(providers.find((p) => p.providerKey === 'discovery-assemblies')).toBeFalsy();
      });

      it('should NOT be included when the TruEst_Assemblies feature is disabled', () => {
        const licenseFacade = TestBed.inject(LicenseFacade);
        licenseFacade.isUkLicenseFlag$ = of(false);
        licenseFacade.isCHLicenseFlag$ = of(false);
        licenseFacade.featureAssemblies$ = of(false);
        licenseFacade.featureTopazDiscovery$ = of(true);

        const itemManagerFacade = TestBed.inject(ItemManagerFacade);
        itemManagerFacade.selectedFavorite$ = of(<any>{ industry: DiscriminatorIndustry.Electrical });

        const discoveryAssembliesContentProvider = TestBed.inject(DiscoveryAssembliesContentProvider);
        discoveryAssembliesContentProvider.providerKey = 'discovery-assemblies';
        const subject = TestBed.inject(ContentProviderFactory);

        // Act
        let providers: ContentProvider[];
        subject.favoriteItemsContentProviders$.subscribe((p) => (providers = p));

        // Assert
        expect(providers.find((p) => p.providerKey === 'discovery-assemblies')).toBeFalsy();
      });
    });
  });
});
