import { TestBed } from '@angular/core/testing';
import {
  Catalog,
  ContentProvider,
  Discriminator,
  DiscriminatorIndustry,
} from '@hcworkspace/data-models/estimate-models';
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
import { ItemLibraryContentProvider } from '@hcworkspace/shared/estimating/content-provider/item-library/feature';
import { TOPAZ_ASSEMBLIES_PROVIDER_KEY } from '@hcworkspace/shared/estimating/content-provider/topaz-assemblies/model';
import { TOPAZ_COMPONENT_PROVIDER_KEY } from '@hcworkspace/shared/estimating/content-provider/topaz-component/model';
import { WORKBENCH_ASSEMBLIES_PROVIDER_KEY } from '@hcworkspace/shared/estimating/content-provider/workbench-assemblies/model';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { TrimbleLicense } from '@hcworkspace/shared/platform/mep-license/model';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { ContentProviderFactory } from './content-provider.factory';

describe('ContentProviderFactory ', () => {
  let mockItemLibraryContentProvider;
  let discoveryAssembliesContentProvider;
  let featureFlagsApiStub: FeatureFlagsApi;
  let trimbleLibraryContentProvider: TrimbleLibraryContentProvider;
  let trimbleLibraryAssembliesContentProvider: TrimbleLibraryAssembliesContentProvider;
  let trimbleLibraryWorkbenchAssembliesContentProvider: TrimbleLibraryWorkbenchAssembliesContentProvider;

  beforeEach(() => {
    const licenseFacadeStub = {
      license$: of({ features: [] } as TrimbleLicense),
    };

    featureFlagsApiStub = {
      featureHvacIndustry$: of(false),
      featureTopazUserPricing$: of(false),
    } as FeatureFlagsApi;
    const itemLibraryContentProvider = {};
    const discoveryNAElectricalProvider = {};
    const discoveryNAMechanicalProvider = {};
    const discoveryUKElectricalProvider = {};
    const discoveryUKMechanicalProvider = {};
    const hvacRectangularProvider = {};
    const hvacRoundProvider = {};
    const assembliesContentProvider = {};
    const assembliesNaContentProvider = {};
    const assembliesUkElectricalContentProvider = {};
    const assembliesUkMechanicalContentProvider = {};
    const workbenchAssembliesContentProvider = {};
    const estimateFacade = {
      selectedEstimate$: of(<any>{}),
    };
    const itemManagerFacade = {
      selectedFavorite$: of(<any>{}),
    };
    const favoritesContentProvider = {};
    const assemblyFavoritesContentProvider = {};
    const recommendedItemsContentProvider = {};

    trimbleLibraryContentProvider = MockService(TrimbleLibraryContentProvider);
    trimbleLibraryAssembliesContentProvider = MockService(TrimbleLibraryAssembliesContentProvider);
    trimbleLibraryWorkbenchAssembliesContentProvider = MockService(TrimbleLibraryWorkbenchAssembliesContentProvider);

    TestBed.configureTestingModule({
      providers: [
        ContentProviderFactory,
        { provide: EstimatesFacade, useFactory: () => estimateFacade },
        { provide: ItemManagerFacade, useFactory: () => itemManagerFacade },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
        { provide: ItemLibraryContentProvider, useFactory: () => itemLibraryContentProvider },
        { provide: FavoritesContentProvider, useFactory: () => favoritesContentProvider },
        { provide: RecommendedItemsContentProvider, useFactory: () => recommendedItemsContentProvider },
        { provide: AssemblyFavoritesContentProvider, useFactory: () => assemblyFavoritesContentProvider },
        { provide: DiscoveryNAElectricalContentProvider, useFactory: () => discoveryNAElectricalProvider },
        { provide: DiscoveryNAMechanicalContentProvider, useFactory: () => discoveryNAMechanicalProvider },
        { provide: DiscoveryUKElectricalContentProvider, useFactory: () => discoveryUKElectricalProvider },
        { provide: DiscoveryUKMechanicalContentProvider, useFactory: () => discoveryUKMechanicalProvider },
        { provide: AssembliesContentProvider, useFactory: () => assembliesContentProvider },
        { provide: AssembliesNAContentProvider, useFactory: () => assembliesNaContentProvider },
        { provide: AssembliesUKElectricalContentProvider, useFactory: () => assembliesUkElectricalContentProvider },
        { provide: AssembliesUKMechanicalContentProvider, useFactory: () => assembliesUkMechanicalContentProvider },
        { provide: WorkbenchAssembliesContentProvider, useFactory: () => workbenchAssembliesContentProvider },
        { provide: TrimbleLibraryContentProvider, useValue: trimbleLibraryContentProvider },
        { provide: DiscoveryHvacRectangularProvider, useFactory: () => hvacRectangularProvider },
        { provide: DiscoveryHvacRoundProvider, useFactory: () => hvacRoundProvider },
        { provide: FeatureFlagsApi, useFactory: () => featureFlagsApiStub },
        { provide: TrimbleLibraryAssembliesContentProvider, useValue: trimbleLibraryAssembliesContentProvider },
        {
          provide: TrimbleLibraryWorkbenchAssembliesContentProvider,
          useValue: trimbleLibraryWorkbenchAssembliesContentProvider,
        },
      ],
    });

    mockItemLibraryContentProvider = TestBed.inject(ItemLibraryContentProvider);
    mockItemLibraryContentProvider.providerName = 'Item Library';

    discoveryAssembliesContentProvider = TestBed.inject(AssembliesNAContentProvider);
    discoveryAssembliesContentProvider.providerKey = Catalog.Assemblies;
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

  describe('recommendedItemsContentProviders$', () => {
    it('should return the Recommended Items content provider', () => {
      const recommenedItemsContentProvider = TestBed.inject(RecommendedItemsContentProvider);
      recommenedItemsContentProvider.providerKey = 'recommendedItems';

      const subject = TestBed.inject(ContentProviderFactory);

      let recommendedItemsProviders;
      subject.recommendedItemsContentProviders$.subscribe((providers) => (recommendedItemsProviders = providers));

      expect(recommendedItemsProviders).toEqual([recommenedItemsContentProvider]);
    });
  });

  describe('takeoffAssemblyFavoritesContentProviders$', () => {
    it('should return the assembly favorites content providers', () => {
      const assemblyFavoritesContentProvider = TestBed.inject(AssemblyFavoritesContentProvider);
      assemblyFavoritesContentProvider.providerKey = 'favorites';

      const subject = TestBed.inject(ContentProviderFactory);

      let favoritesProviders;
      subject.takeoffAssemblyFavoritesContentProviders$.subscribe((providers) => (favoritesProviders = providers));

      expect(favoritesProviders).toEqual([assemblyFavoritesContentProvider]);
    });
  });

  describe('assembliesContentProviders$', () => {
    [Discriminator.US, Discriminator.CA, Discriminator.UK].forEach((region) => {
      it(`should return single assemblies provider for any region: AssembliesContentProvider type when featureTopazUserPricing is false`, () => {
        featureFlagsApiStub.featureTopazUserPricing$ = of(false);
        const assembliesContentProvider = TestBed.inject(AssembliesContentProvider);
        assembliesContentProvider.providerKey = TOPAZ_ASSEMBLIES_PROVIDER_KEY;
        const estimatesFacade = TestBed.inject(EstimatesFacade);
        estimatesFacade.selectedEstimate$ = of({ industry: DiscriminatorIndustry.Electrical } as Estimate);

        const subject = TestBed.inject(ContentProviderFactory);
        let assembliesProviders;
        subject.assembliesContentProviders$.subscribe((providers) => (assembliesProviders = providers));

        expect(assembliesProviders).toEqual([assembliesContentProvider]);
      });
    });

    [Discriminator.US, Discriminator.CA, Discriminator.UK].forEach((region) => {
      it(`should return single assemblies provider for any region: TrimbleLibraryAssembliesContentProvider type when featureTopazUserPricing is true`, () => {
        featureFlagsApiStub.featureTopazUserPricing$ = of(true);
        trimbleLibraryAssembliesContentProvider.providerKey = TOPAZ_ASSEMBLIES_PROVIDER_KEY;
        const estimatesFacade = TestBed.inject(EstimatesFacade);
        estimatesFacade.selectedEstimate$ = of({ industry: DiscriminatorIndustry.Electrical } as Estimate);

        const subject = TestBed.inject(ContentProviderFactory);
        let assembliesProviders;
        subject.assembliesContentProviders$.subscribe((providers) => (assembliesProviders = providers));

        expect(assembliesProviders).toEqual([trimbleLibraryAssembliesContentProvider]);
      });
    });

    [Discriminator.US, Discriminator.CA, Discriminator.UK].forEach((region) => {
      it(`should return single workbench assemblies provider for supported region: WorkbenchAssembliesContentProvider type when featureTopazUserPricing is false`, () => {
        featureFlagsApiStub.featureTopazUserPricing$ = of(false);
        const assembliesContentProvider = TestBed.inject(AssembliesContentProvider);
        assembliesContentProvider.providerKey = TOPAZ_ASSEMBLIES_PROVIDER_KEY;
        const workbenchAssembliesContentProvider = TestBed.inject(WorkbenchAssembliesContentProvider);
        workbenchAssembliesContentProvider.providerKey = WORKBENCH_ASSEMBLIES_PROVIDER_KEY;
        const estimatesFacade = TestBed.inject(EstimatesFacade);
        estimatesFacade.selectedEstimate$ = of({ industry: DiscriminatorIndustry.Electrical } as Estimate);
        const licenseFacade = TestBed.inject(LicenseFacade);
        licenseFacade.license$ = of({ features: ['FEA-MEP-CRAFTTABLE'] } as TrimbleLicense);

        const subject = TestBed.inject(ContentProviderFactory);
        let assembliesProviders;
        subject.assembliesContentProviders$.subscribe((providers) => (assembliesProviders = providers));

        expect(assembliesProviders).toEqual([assembliesContentProvider, workbenchAssembliesContentProvider]);
      });
    });

    [Discriminator.US, Discriminator.CA, Discriminator.UK].forEach((region) => {
      it(`should return single workbench assemblies provider for supported region: TrimbleLibraryWorkbenchAssembliesContentProvider type when featureTopazUserPricing is true`, () => {
        featureFlagsApiStub.featureTopazUserPricing$ = of(true);
        trimbleLibraryWorkbenchAssembliesContentProvider.providerKey = WORKBENCH_ASSEMBLIES_PROVIDER_KEY;
        const estimatesFacade = TestBed.inject(EstimatesFacade);
        estimatesFacade.selectedEstimate$ = of({ industry: DiscriminatorIndustry.Electrical } as Estimate);
        const licenseFacade = TestBed.inject(LicenseFacade);
        licenseFacade.license$ = of({ features: ['FEA-MEP-CRAFTTABLE'] } as TrimbleLicense);

        const subject = TestBed.inject(ContentProviderFactory);
        let assembliesProviders;
        subject.assembliesContentProviders$.subscribe((providers) => (assembliesProviders = providers));

        expect(assembliesProviders).toEqual([
          trimbleLibraryAssembliesContentProvider,
          trimbleLibraryWorkbenchAssembliesContentProvider,
        ]);
      });
    });
  });

  describe('hvacContentProviders$', () => {
    it('should return both HVAC content providers if the HVAC Industry feature is enabled', () => {
      const hvacRectangularProvider = TestBed.inject(DiscoveryHvacRectangularProvider);
      hvacRectangularProvider.providerKey = 'rectangular';
      const hvacRoundProvider = TestBed.inject(DiscoveryHvacRoundProvider);
      hvacRoundProvider.providerKey = 'round';
      const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
      featureFlagsApi.featureHvacIndustry$ = of(true);

      const subject = TestBed.inject(ContentProviderFactory);

      let hvacProviders;
      subject.hvacContentProviders$.subscribe((providers) => (hvacProviders = providers));

      expect(hvacProviders).toEqual([hvacRectangularProvider, hvacRoundProvider]);
    });

    it('should return no HVAC content providers if the HVAC Industry feature is NOT enabled', () => {
      const hvacRectangularProvider = TestBed.inject(DiscoveryHvacRectangularProvider);
      hvacRectangularProvider.providerKey = 'rectangular';
      const hvacRoundProvider = TestBed.inject(DiscoveryHvacRoundProvider);
      hvacRoundProvider.providerKey = 'round';
      const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
      featureFlagsApi.featureHvacIndustry$ = of(false);

      const subject = TestBed.inject(ContentProviderFactory);

      let hvacProviders;
      subject.hvacContentProviders$.subscribe((providers) => (hvacProviders = providers));

      expect(hvacProviders).toEqual([]);
    });
  });

  describe('libraryTakeoffProviders', () => {
    it('should return Discovery NA Mechanical provider and Item Library providers if the Takeoff Refactor feature is enabled without country specific flags and the NA Mech Discovery flag is enabled', () => {
      const discoveryNAMechanicalProvider = TestBed.inject(DiscoveryNAMechanicalContentProvider);
      const itemLibraryContentProvider = TestBed.inject(ItemLibraryContentProvider);
      const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
      featureFlagsApi.isUkLicenseFlag$ = of(false);
      featureFlagsApi.featureTopazUserPricing$ = of(false);

      const subject = TestBed.inject(ContentProviderFactory);

      let providers;
      subject.libraryTakeoffProviders$.subscribe((configs) => (providers = configs));

      expect(providers).toEqual([discoveryNAMechanicalProvider, itemLibraryContentProvider]);
    });

    it('should return Discovery UK and Item Library providers', () => {
      const discoveryProvider = TestBed.inject(DiscoveryUKElectricalContentProvider);
      const itemLibraryContentProvider = TestBed.inject(ItemLibraryContentProvider);
      const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
      const estimateFacade = TestBed.inject(EstimatesFacade);
      estimateFacade.selectedEstimate$ = of(<any>{ industry: DiscriminatorIndustry.Electrical });
      featureFlagsApi.isUkLicenseFlag$ = of(true);
      featureFlagsApi.featureTopazUserPricing$ = of(false);

      const subject = TestBed.inject(ContentProviderFactory);

      let providers;
      subject.libraryTakeoffProviders$.subscribe((configs) => (providers = configs));

      expect(providers).toEqual([discoveryProvider, itemLibraryContentProvider]);
    });

    it('should return TrimbleLibraryContentProvider and Item Library Provider when have FF featureTopazUserPricing', (done) => {
      const estimateFacade = TestBed.inject(EstimatesFacade);
      estimateFacade.selectedEstimate$ = of({ industry: DiscriminatorIndustry.Electrical } as Estimate);
      const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
      featureFlagsApi.isUkLicenseFlag$ = of(false);
      featureFlagsApi.featureTopazUserPricing$ = of(true);

      const subject = TestBed.inject(ContentProviderFactory);

      subject.libraryTakeoffProviders$.subscribe((configs) => {
        expect(configs).toEqual([trimbleLibraryContentProvider, mockItemLibraryContentProvider]);
        done();
      });
    });
  });

  describe('contentProviders$', () => {
    it('should return the trimbleLibraryContentProvider and  itemLibraryProvider as Providers when featureTopazUserPricing is true', () => {
      const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
      featureFlagsApi.featureTopazUserPricing$ = of(true);

      const licenseFacade = TestBed.inject(LicenseFacade);
      featureFlagsApi.isUkLicenseFlag$ = of(true);
      licenseFacade.license$ = of({ features: ['FEA-MEP-CRAFTTABLE'] } as TrimbleLicense);

      const trimbleLibraryContentProvider = TestBed.inject(TrimbleLibraryContentProvider);
      trimbleLibraryContentProvider.providerKey = TOPAZ_COMPONENT_PROVIDER_KEY;

      const itemLibraryContentProvider = TestBed.inject(ItemLibraryContentProvider);
      itemLibraryContentProvider.providerKey = Catalog.ItemLibrary;

      const estimateFacade = TestBed.inject(EstimatesFacade);
      estimateFacade.selectedEstimate$ = of({ industry: DiscriminatorIndustry.Electrical } as Estimate);

      const subject = TestBed.inject(ContentProviderFactory);

      // Act
      let allProviders;
      subject.contentProviders$.subscribe((providers) => (allProviders = providers));

      // Assert
      expect(allProviders).toEqual([trimbleLibraryContentProvider, itemLibraryContentProvider]);
    });

    it('should return the discoveryUKElectrical, Item Library and workbenchAssemblies as Providers when the license is UK, featureTopazDiscoveryUK is available and the estimate industry is Electrical', () => {
      const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
      const licenseFacade = TestBed.inject(LicenseFacade);
      featureFlagsApi.isUkLicenseFlag$ = of(true);
      featureFlagsApi.featureTopazUserPricing$ = of(false);
      licenseFacade.license$ = of({ features: ['FEA-MEP-CRAFTTABLE'] } as TrimbleLicense);

      const discoveryUKElectricalContentProvider = TestBed.inject(DiscoveryUKElectricalContentProvider);
      discoveryUKElectricalContentProvider.providerKey = Catalog.TopazNaElectrical;

      const assembliesUkElectricalContentProvider = TestBed.inject(AssembliesUKElectricalContentProvider);
      assembliesUkElectricalContentProvider.providerKey = Catalog.Assemblies;

      const workbenchAssembliesContentProvider = TestBed.inject(WorkbenchAssembliesContentProvider);
      workbenchAssembliesContentProvider.providerKey = Catalog.AssemblyLibrary;

      const estimateFacade = TestBed.inject(EstimatesFacade);
      estimateFacade.selectedEstimate$ = of(<any>{ industry: DiscriminatorIndustry.Electrical });

      const subject = TestBed.inject(ContentProviderFactory);

      // Act
      let allProviders;
      subject.contentProviders$.subscribe((providers) => (allProviders = providers));

      // Assert
      expect(allProviders).toEqual([
        discoveryUKElectricalContentProvider,
        workbenchAssembliesContentProvider,
        assembliesUkElectricalContentProvider,
        mockItemLibraryContentProvider,
      ]);
    });

    it('should return the discoveryUKMechanical, Item Library and workbenchAssemblies as Providers when the license is UK, featureTopazDiscoveryUK is available and the estimate industry is Mechanical', () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
      featureFlagsApi.isUkLicenseFlag$ = of(true);
      featureFlagsApi.featureTopazUserPricing$ = of(false);
      licenseFacade.license$ = of({ features: ['FEA-MEP-CRAFTTABLE'] } as TrimbleLicense);

      const discoveryUKMechanicalContentProvider = TestBed.inject(DiscoveryUKMechanicalContentProvider);
      discoveryUKMechanicalContentProvider.providerKey = Catalog.TopazComponent;

      const assembliesUkMechanicalContentProvider = TestBed.inject(AssembliesUKMechanicalContentProvider);
      assembliesUkMechanicalContentProvider.providerKey = Catalog.Assemblies;

      const workbenchAssembliesContentProvider = TestBed.inject(WorkbenchAssembliesContentProvider);
      workbenchAssembliesContentProvider.providerKey = Catalog.AssemblyLibrary;

      const estimateFacade = TestBed.inject(EstimatesFacade);
      estimateFacade.selectedEstimate$ = of(<any>{ industry: DiscriminatorIndustry.Mechanical });

      const subject = TestBed.inject(ContentProviderFactory);

      // Act
      let allProviders;
      subject.contentProviders$.subscribe((providers) => (allProviders = providers));

      // Assert
      expect(allProviders).toEqual([
        discoveryUKMechanicalContentProvider,
        workbenchAssembliesContentProvider,
        assembliesUkMechanicalContentProvider,
        mockItemLibraryContentProvider,
      ]);
    });

    it(`should return the
    Discovery NA Electrical provider
    Item Library Provider
    assemblies provider with drilldown
  when the when the license is non-eu and the estimate industry is Electrical`, () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
      featureFlagsApi.isUkLicenseFlag$ = of(false);
      featureFlagsApi.featureTopazUserPricing$ = of(false);
      licenseFacade.license$ = of({ features: ['FEA-MEP-CRAFTTABLE'] } as TrimbleLicense);

      const estimateFacade = TestBed.inject(EstimatesFacade);
      estimateFacade.selectedEstimate$ = of(<any>{ industry: DiscriminatorIndustry.Electrical });

      const discoveryNAElectricalProvider = TestBed.inject(DiscoveryNAElectricalContentProvider);
      discoveryNAElectricalProvider.providerKey = Catalog.TopazNaElectrical;

      const workbenchAssembliesContentProvider = TestBed.inject(WorkbenchAssembliesContentProvider);
      workbenchAssembliesContentProvider.providerKey = Catalog.AssemblyLibrary;

      const assembliesContentProvider = TestBed.inject(AssembliesNAContentProvider);
      assembliesContentProvider.providerKey = Catalog.Assemblies;

      const subject = TestBed.inject(ContentProviderFactory);

      // Act
      let provider;
      subject.contentProviders$.subscribe((p) => (provider = p));

      // Assert
      expect(provider).toEqual([
        discoveryNAElectricalProvider,
        assembliesContentProvider,
        workbenchAssembliesContentProvider,
        mockItemLibraryContentProvider,
      ]);
    });

    it(`should return the
          Discovery NA Electrical provider
          Item Library Provider
          assemblies provider
        when the when the license is non-eu and the estimate industry is Electrical
        And the Assembly library provider if the craft table feature is enabled`, () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
      featureFlagsApi.isUkLicenseFlag$ = of(false);
      featureFlagsApi.featureTopazUserPricing$ = of(false);
      licenseFacade.license$ = of({ features: ['FEA-MEP-CRAFTTABLE'] } as TrimbleLicense);

      const estimateFacade = TestBed.inject(EstimatesFacade);
      estimateFacade.selectedEstimate$ = of(<any>{ industry: DiscriminatorIndustry.Electrical });

      const discoveryNAElectricalProvider = TestBed.inject(DiscoveryNAElectricalContentProvider);
      discoveryNAElectricalProvider.providerKey = Catalog.TopazNaElectrical;

      const workbenchAssembliesContentProvider = TestBed.inject(WorkbenchAssembliesContentProvider);
      workbenchAssembliesContentProvider.providerKey = Catalog.AssemblyLibrary;

      const assembliesContentProvider = TestBed.inject(AssembliesNAContentProvider);
      assembliesContentProvider.providerKey = Catalog.Assemblies;

      const subject = TestBed.inject(ContentProviderFactory);

      // Act
      let provider;
      subject.contentProviders$.subscribe((p) => (provider = p));

      // Assert
      expect(provider).toEqual([
        discoveryNAElectricalProvider,
        assembliesContentProvider,
        workbenchAssembliesContentProvider,
        mockItemLibraryContentProvider,
      ]);
    });

    it('should return Discovery NA Mechanical provider and Item Library provider when the license is non-eu, the estimate industry is Mechanical and the NA Mech Discovery flag is enabled', () => {
      const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
      featureFlagsApi.isUkLicenseFlag$ = of(false);
      featureFlagsApi.featureTopazUserPricing$ = of(false);
      const discoveryNAMechanicalProvider = TestBed.inject(DiscoveryNAMechanicalContentProvider);
      discoveryNAMechanicalProvider.providerKey = Catalog.TopazComponent;
      const subject = TestBed.inject(ContentProviderFactory);

      let providers;
      subject.contentProviders$.subscribe((configs) => (providers = configs));

      expect(providers).toEqual([discoveryNAMechanicalProvider, mockItemLibraryContentProvider]);
    });

    it('should return Discovery NA Mechanical provider and New Item Library provider when the license is non-eu, the estimate industry is Mechanical and the NA Mech Discovery flag is enabled', () => {
      const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
      featureFlagsApi.isUkLicenseFlag$ = of(false);
      featureFlagsApi.featureTopazUserPricing$ = of(false);
      const discoveryNAMechanicalProvider = TestBed.inject(DiscoveryNAMechanicalContentProvider);
      discoveryNAMechanicalProvider.providerKey = Catalog.TopazComponent;
      mockItemLibraryContentProvider = TestBed.inject(ItemLibraryContentProvider);
      const subject = TestBed.inject(ContentProviderFactory);

      let providers;
      subject.contentProviders$.subscribe((configs) => (providers = configs));

      expect(providers).toEqual([discoveryNAMechanicalProvider, mockItemLibraryContentProvider]);
    });
  });

  describe('libraryContentProviders$', () => {
    it(`should return the
          Discovery NA Electrical provider
          Item Library Provider
        when the when the license is non-eu and the estimate industry is Electrical`, () => {
      const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
      featureFlagsApi.isUkLicenseFlag$ = of(false);
      featureFlagsApi.featureTopazUserPricing$ = of(false);

      const estimateFacade = TestBed.inject(EstimatesFacade);
      estimateFacade.selectedEstimate$ = of(<any>{ industry: DiscriminatorIndustry.Electrical });

      const discoveryNAElectricalProvider = TestBed.inject(DiscoveryNAElectricalContentProvider);
      discoveryNAElectricalProvider.providerKey = Catalog.TopazNaElectrical;

      const workbenchAssembliesContentProvider = TestBed.inject(WorkbenchAssembliesContentProvider);
      workbenchAssembliesContentProvider.providerKey = Catalog.AssemblyLibrary;

      const assembliesContentProvider = TestBed.inject(AssembliesNAContentProvider);
      assembliesContentProvider.providerKey = Catalog.Assemblies;

      const subject = TestBed.inject(ContentProviderFactory);

      // Act
      let provider;
      subject.libraryContentProviders$.subscribe((p) => (provider = p));

      // Assert
      expect(provider).toEqual([discoveryNAElectricalProvider, mockItemLibraryContentProvider]);
    });

    it('should return Discovery NA Mechanical provider and Item Library Provider when the license is non-eu, the estimate industry is Mechanical and the NA Mech Discovery flag is enabled', () => {
      const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
      featureFlagsApi.isUkLicenseFlag$ = of(false);
      featureFlagsApi.featureTopazUserPricing$ = of(false);

      const discoveryNAMechanicalProvider = TestBed.inject(DiscoveryNAMechanicalContentProvider);
      discoveryNAMechanicalProvider.providerKey = Catalog.TopazComponent;
      const subject = TestBed.inject(ContentProviderFactory);

      let providers;
      subject.libraryContentProviders$.subscribe((configs) => (providers = configs));

      expect(providers).toEqual([discoveryNAMechanicalProvider, mockItemLibraryContentProvider]);
    });

    it('should return TrimbleLibraryContentProvider and ItemLibraryProvider when featureTopazUserPricing is active', (done) => {
      const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
      featureFlagsApi.isUkLicenseFlag$ = of(false);
      featureFlagsApi.featureTopazUserPricing$ = of(true);

      const estimateFacade = TestBed.inject(EstimatesFacade);
      estimateFacade.selectedEstimate$ = of({ industry: DiscriminatorIndustry.Electrical } as Estimate);

      const subject = TestBed.inject(ContentProviderFactory);

      subject.libraryContentProviders$.subscribe((configs) => {
        expect(configs).toEqual([trimbleLibraryContentProvider, mockItemLibraryContentProvider]);
        done();
      });
    });
  });

  describe('favoriteItemsContentProviders$', () => {
    it('should return the discoveryUKElectrical, Item Library and assembliesUkElectrical as Providers when the license is UK, featureTopazDiscoveryUK is available and the selected Favorite industry is Electrical', () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
      featureFlagsApi.isUkLicenseFlag$ = of(true);
      featureFlagsApi.featureImproveFavorites$ = of(false);
      licenseFacade.license$ = of({ features: ['FEA-MEP-CRAFTTABLE'] } as TrimbleLicense);

      const discoveryUKElectricalContentProvider = TestBed.inject(DiscoveryUKElectricalContentProvider);
      discoveryUKElectricalContentProvider.providerKey = Catalog.TopazComponent;

      const workbenchAssembliesContentProvider = TestBed.inject(WorkbenchAssembliesContentProvider);
      workbenchAssembliesContentProvider.providerKey = Catalog.AssemblyLibrary;

      const assembliesUkElectricalContentProvider = TestBed.inject(AssembliesUKElectricalContentProvider);
      assembliesUkElectricalContentProvider.providerKey = Catalog.Assemblies;

      const itemManagerFacade = TestBed.inject(ItemManagerFacade);
      itemManagerFacade.selectedFavorite$ = of(<any>{ industry: DiscriminatorIndustry.Electrical });

      const subject = TestBed.inject(ContentProviderFactory);

      // Act
      let allProviders;
      subject.favoriteItemsContentProviders$.subscribe((providers) => (allProviders = providers));

      // Assert
      expect(allProviders).toEqual([
        discoveryUKElectricalContentProvider,
        workbenchAssembliesContentProvider,
        assembliesUkElectricalContentProvider,
        mockItemLibraryContentProvider,
      ]);
    });

    it('should return the discoveryUKMechanical, Item Library and assembliesUkMechanical as Providers when the license is UK, featureTopazDiscoveryUK is available and the selected Favorite industry is Mechanical', () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
      featureFlagsApi.isUkLicenseFlag$ = of(true);
      featureFlagsApi.featureImproveFavorites$ = of(false);
      licenseFacade.license$ = of({ features: ['FEA-MEP-CRAFTTABLE'] } as TrimbleLicense);

      const discoveryUKMechanicalContentProvider = TestBed.inject(DiscoveryUKMechanicalContentProvider);
      discoveryUKMechanicalContentProvider.providerKey = Catalog.TopazComponent;

      const workbenchAssembliesContentProvider = TestBed.inject(WorkbenchAssembliesContentProvider);
      workbenchAssembliesContentProvider.providerKey = Catalog.AssemblyLibrary;

      const assembliesUkMechanicalContentProvider = TestBed.inject(AssembliesUKMechanicalContentProvider);
      assembliesUkMechanicalContentProvider.providerKey = Catalog.Assemblies;

      const itemManagerFacade = TestBed.inject(ItemManagerFacade);
      itemManagerFacade.selectedFavorite$ = of(<any>{ industry: DiscriminatorIndustry.Mechanical });

      const subject = TestBed.inject(ContentProviderFactory);

      // Act
      let allProviders;
      subject.favoriteItemsContentProviders$.subscribe((providers) => (allProviders = providers));

      // Assert
      expect(allProviders).toEqual([
        discoveryUKMechanicalContentProvider,
        workbenchAssembliesContentProvider,
        assembliesUkMechanicalContentProvider,
        mockItemLibraryContentProvider,
      ]);
    });

    it('should return the Discovery NA Electrical provider, Assembly Provider, Assembly library provider and Item Library Provider when the when the license is non-eu and the selected Favorite industry is Electrical', () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
      featureFlagsApi.isUkLicenseFlag$ = of(false);
      featureFlagsApi.featureImproveFavorites$ = of(false);
      licenseFacade.license$ = of({ features: ['FEA-MEP-CRAFTTABLE'] } as TrimbleLicense);

      const workbenchAssembliesContentProvider = TestBed.inject(WorkbenchAssembliesContentProvider);
      workbenchAssembliesContentProvider.providerKey = Catalog.AssemblyLibrary;

      const itemManagerFacade = TestBed.inject(ItemManagerFacade);
      itemManagerFacade.selectedFavorite$ = of(<any>{ industry: DiscriminatorIndustry.Electrical });

      const discoveryNAElectricalProvider = TestBed.inject(DiscoveryNAElectricalContentProvider);
      discoveryNAElectricalProvider.providerKey = Catalog.TopazNaElectrical;

      const subject = TestBed.inject(ContentProviderFactory);

      // Act
      let provider;
      subject.favoriteItemsContentProviders$.subscribe((p) => (provider = p));

      // Assert
      expect(provider).toEqual([
        discoveryNAElectricalProvider,
        discoveryAssembliesContentProvider,
        workbenchAssembliesContentProvider,
        mockItemLibraryContentProvider,
      ]);
    });

    it(`should return the Discovery NA Electrical provider, Assembly Provider, and Item Library Provider but not the Assembly library provider
    when the license is non-eu and the selected Favorite industry is Electrical`, () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
      featureFlagsApi.isUkLicenseFlag$ = of(false);
      featureFlagsApi.featureImproveFavorites$ = of(false);
      licenseFacade.license$ = of({ features: ['FEA-MEP-CRAFTTABLE'] } as TrimbleLicense);

      const workbenchAssembliesContentProvider = TestBed.inject(WorkbenchAssembliesContentProvider);
      workbenchAssembliesContentProvider.providerKey = Catalog.AssemblyLibrary;

      const itemManagerFacade = TestBed.inject(ItemManagerFacade);
      itemManagerFacade.selectedFavorite$ = of(<any>{ industry: DiscriminatorIndustry.Electrical });

      const discoveryNAElectricalProvider = TestBed.inject(DiscoveryNAElectricalContentProvider);
      discoveryNAElectricalProvider.providerKey = Catalog.TopazNaElectrical;

      const subject = TestBed.inject(ContentProviderFactory);

      // Act
      let provider;
      subject.favoriteItemsContentProviders$.subscribe((p) => (provider = p));

      // Assert
      expect(provider).toEqual([
        discoveryNAElectricalProvider,
        discoveryAssembliesContentProvider,
        workbenchAssembliesContentProvider,
        mockItemLibraryContentProvider,
      ]);
    });

    it('should return Discovery NA Mechanical provider and Item Library Provider when the license is non-eu, the selected Favorite industry is Mechanical and the NA Mech Discovery flag is enabled', () => {
      const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
      featureFlagsApi.isUkLicenseFlag$ = of(false);
      featureFlagsApi.featureImproveFavorites$ = of(false);

      const itemManagerFacade = TestBed.inject(ItemManagerFacade);
      itemManagerFacade.selectedFavorite$ = of(<any>{ industry: DiscriminatorIndustry.Mechanical });

      const discoveryNAMechanicalProvider = TestBed.inject(DiscoveryNAMechanicalContentProvider);
      discoveryNAMechanicalProvider.providerKey = Catalog.TopazComponent;
      const subject = TestBed.inject(ContentProviderFactory);

      let providers;
      subject.favoriteItemsContentProviders$.subscribe((configs) => (providers = configs));

      expect(providers).toEqual([discoveryNAMechanicalProvider, mockItemLibraryContentProvider]);
    });

    describe('Assemblies Provider', () => {
      it('should be included when TruEst_TopazDiscovery feature is enabled & the selected Favorite industry is Electrical and featureImproveFavorites is false ', () => {
        const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
        featureFlagsApi.isUkLicenseFlag$ = of(false);
        featureFlagsApi.featureImproveFavorites$ = of(false);

        const itemManagerFacade = TestBed.inject(ItemManagerFacade);
        itemManagerFacade.selectedFavorite$ = of(<any>{ industry: DiscriminatorIndustry.Electrical });

        const subject = TestBed.inject(ContentProviderFactory);

        // Act
        let providers: ContentProvider[];
        subject.favoriteItemsContentProviders$.subscribe((p) => (providers = p));

        // Assert
        expect(providers.find((p) => p.providerKey === Catalog.Assemblies)).toBeTruthy();
      });

      it('should NOT be included when TruEst_TopazDiscovery feature is enabled & the selected Favorite industry is Electrical but featureImproveFavorites is true', () => {
        const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
        featureFlagsApi.isUkLicenseFlag$ = of(false);
        featureFlagsApi.featureImproveFavorites$ = of(true);

        const itemManagerFacade = TestBed.inject(ItemManagerFacade);
        itemManagerFacade.selectedFavorite$ = of(<any>{ industry: DiscriminatorIndustry.Electrical });

        const subject = TestBed.inject(ContentProviderFactory);

        // Act
        let providers: ContentProvider[];
        subject.favoriteItemsContentProviders$.subscribe((p) => (providers = p));

        // Assert
        expect(providers.find((p) => p.providerKey === 'assemblies')).toBeFalsy();
      });

      it('should NOT be included when the selected favorite industry is NOT Electrical', () => {
        const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
        featureFlagsApi.isUkLicenseFlag$ = of(false);
        featureFlagsApi.featureImproveFavorites$ = of(false);

        const itemManagerFacade = TestBed.inject(ItemManagerFacade);
        itemManagerFacade.selectedFavorite$ = of(<any>{ industry: DiscriminatorIndustry.Mechanical });

        const subject = TestBed.inject(ContentProviderFactory);

        // Act
        let providers: ContentProvider[];
        subject.favoriteItemsContentProviders$.subscribe((p) => (providers = p));

        // Assert
        expect(providers.find((p) => p.providerKey === 'assemblies')).toBeFalsy();
      });

      it('should NOT be included when the region is UK', () => {
        const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
        featureFlagsApi.isUkLicenseFlag$ = of(true);
        featureFlagsApi.featureImproveFavorites$ = of(false);

        const itemManagerFacade = TestBed.inject(ItemManagerFacade);
        itemManagerFacade.selectedFavorite$ = of(<any>{ industry: DiscriminatorIndustry.Mechanical });

        const subject = TestBed.inject(ContentProviderFactory);

        // Act
        let providers: ContentProvider[];
        subject.favoriteItemsContentProviders$.subscribe((p) => (providers = p));

        // Assert
        expect(providers.find((p) => p.providerKey === 'assemblies')).toBeFalsy();
      });
    });
  });

  describe('favoritesContentProviders$', () => {
    it('should unsubscribe', () => {
      const subject = TestBed.inject(ContentProviderFactory);
      const unsubscribeSpy = spyOn(subject.unsubscribe$, 'next');

      subject.ngOnDestroy();

      expect(unsubscribeSpy).toHaveBeenCalled();
    });
  });
});
