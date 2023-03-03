import { TestBed } from '@angular/core/testing';
import {
  Catalog,
  ContentProvider,
  Discriminator,
  DiscriminatorIndustry,
} from '@hcworkspace/data-models/estimate-models';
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
  TopazCaElectricalContentProvider,
  TopazUsElectricalContentProvider,
} from '@hcworkspace/hcui/content-providers/feature';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { ItemManagerFacade } from '@hcworkspace/hcui/item-manager/data-access';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { FEA_MEP_CRAFTTABLE } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { TrimbleLicense } from '@hcworkspace/shared/platform/mep-license/model';
import { of } from 'rxjs';
import { ContentProviderFactory } from './content-provider.factory';
import { AssembliesHelper } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { MockService } from 'ng-mocks';
import { ApplicationSettings } from '@hcworkspace/shared/application-settings/model';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';

describe('ContentProviderFactory ', () => {
  let mockItemLibraryContentProvider;
  let discoveryAssembliesContentProvider;

  beforeEach(() => {
    const licenseFacadeStub = {
      featureItemManager$: of(true),
      featureCraftTableAssembly$: of(false),
      featureHvacIndustry$: of(false),
      featureTopazDiscoveryUK$: of(false),
      featureDevRefactorTakeoff$: of(false),
      license$: of(),
    };
    const appSettingsFacadeStub = {
      applicationSettings$: of(<any>{}),
    };
    const luckinsContentProvider = {};
    const luckinsIghContentProvider = {};
    const buildingDataContentProvider = {};
    const topazUsEleContentProvider = {};
    const topazCaEleContentProvider = {};
    const itemLibraryContentProvider = {};
    const discoveryNAElectricalProvider = {};
    const discoveryUKElectricalProvider = {};
    const hvacRectangularProvider = {};
    const hvacRoundProvider = {};
    const assembliesContentProvider = {};
    const assemblyLibraryContentProvider = {};
    const estimateFacade = {
      selectedEstimate$: of(<any>{}),
    };
    const itemManagerFacade = {
      selectedFavorite$: of(<any>{}),
    };
    const favoritesContentProvider = {};
    const assemblyFavoritesContentProvider = {};

    const assembliesHelperMock = {
      checkRegionWithIndustries() {
        return false;
      },
    };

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
        { provide: FavoritesContentProvider, useFactory: () => favoritesContentProvider },
        { provide: AssemblyFavoritesContentProvider, useFactory: () => assemblyFavoritesContentProvider },
        { provide: DiscoveryNAElectricalContentProvider, useFactory: () => discoveryNAElectricalProvider },
        { provide: DiscoveryUKElectricalContentProvider, useFactory: () => discoveryUKElectricalProvider },
        { provide: AssembliesContentProvider, useFactory: () => assembliesContentProvider },
        { provide: AssemblyLibraryContentProvider, useFactory: () => assemblyLibraryContentProvider },
        { provide: DiscoveryHvacRectangularProvider, useFactory: () => hvacRectangularProvider },
        { provide: DiscoveryHvacRoundProvider, useFactory: () => hvacRoundProvider },
        { provide: AssembliesHelper, useFactory: () => MockService(AssembliesHelper, assembliesHelperMock) },
      ],
    });

    mockItemLibraryContentProvider = TestBed.inject(ItemLibraryContentProvider);
    mockItemLibraryContentProvider.providerName = 'Item Library';

    discoveryAssembliesContentProvider = TestBed.inject(AssembliesContentProvider);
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
    it('should return both of the assemblies content providers if customer has Workbench access and NA Electrical', () => {
      const assembliesContentProvider = TestBed.inject(AssembliesContentProvider);
      assembliesContentProvider.providerKey = Catalog.Assemblies;
      const assemblyLibraryContentProvider = TestBed.inject(AssemblyLibraryContentProvider);
      assemblyLibraryContentProvider.providerKey = Catalog.AssemblyLibrary;

      const trimbleLicense = {
        features: [FEA_MEP_CRAFTTABLE],
      } as TrimbleLicense;

      const applicationSettings = TestBed.inject(ApplicationSettingsFacade);
      const licenseFacade = TestBed.inject(LicenseFacade);
      const estimatesFacade = TestBed.inject(EstimatesFacade);
      const assembliesHelper: AssembliesHelper = TestBed.inject(AssembliesHelper);

      applicationSettings.applicationSettings$ = of({ region: Discriminator.US } as ApplicationSettings);
      licenseFacade.featureCraftTableAssembly$ = of(true);
      licenseFacade.license$ = of(trimbleLicense);
      estimatesFacade.selectedEstimate$ = of({ industry: DiscriminatorIndustry.Electrical } as Estimate);
      spyOn(assembliesHelper, 'checkRegionWithIndustries').and.returnValue(true);

      const subject = TestBed.inject(ContentProviderFactory);

      let assembliesProviders;
      subject.assembliesContentProviders$.subscribe((providers) => (assembliesProviders = providers));

      expect(assembliesProviders).toEqual([assembliesContentProvider, assemblyLibraryContentProvider]);
    });

    it('should return none of the assemblies content providers if customer has Workbench access and NA Mechanical', () => {
      const assembliesContentProvider = TestBed.inject(AssembliesContentProvider);
      assembliesContentProvider.providerKey = Catalog.Assemblies;
      const assemblyLibraryContentProvider = TestBed.inject(AssemblyLibraryContentProvider);
      assemblyLibraryContentProvider.providerKey = Catalog.AssemblyLibrary;

      const trimbleLicense = {
        features: [FEA_MEP_CRAFTTABLE],
      } as TrimbleLicense;

      const applicationSettings = TestBed.inject(ApplicationSettingsFacade);
      const licenseFacade = TestBed.inject(LicenseFacade);
      const estimatesFacade = TestBed.inject(EstimatesFacade);
      const assembliesHelper: AssembliesHelper = TestBed.inject(AssembliesHelper);

      applicationSettings.applicationSettings$ = of({ region: Discriminator.US } as ApplicationSettings);
      licenseFacade.featureCraftTableAssembly$ = of(true);
      licenseFacade.license$ = of(trimbleLicense);
      estimatesFacade.selectedEstimate$ = of({ industry: DiscriminatorIndustry.Mechanical } as Estimate);
      spyOn(assembliesHelper, 'checkRegionWithIndustries').and.returnValue(false);

      const subject = TestBed.inject(ContentProviderFactory);

      let assembliesProviders;
      subject.assembliesContentProviders$.subscribe((providers) => (assembliesProviders = providers));

      expect(assembliesProviders).toEqual([]);
    });

    it('should only return Trimble assemblies content provider if customer does not have access to Workbench and is NA Electrical', () => {
      const assembliesContentProvider = TestBed.inject(AssembliesContentProvider);
      assembliesContentProvider.providerKey = Catalog.Assemblies;
      const assemblyLibraryContentProvider = TestBed.inject(AssemblyLibraryContentProvider);
      assemblyLibraryContentProvider.providerKey = Catalog.AssemblyLibrary;

      const trimbleLicense = {
        features: ['FEA-MEP-CORE'],
      } as TrimbleLicense;

      const applicationSettings = TestBed.inject(ApplicationSettingsFacade);
      const licenseFacade = TestBed.inject(LicenseFacade);
      const estimatesFacade = TestBed.inject(EstimatesFacade);
      const assembliesHelper: AssembliesHelper = TestBed.inject(AssembliesHelper);

      applicationSettings.applicationSettings$ = of({ region: Discriminator.US } as ApplicationSettings);
      licenseFacade.featureCraftTableAssembly$ = of(false);
      licenseFacade.license$ = of(trimbleLicense);
      estimatesFacade.selectedEstimate$ = of({ industry: DiscriminatorIndustry.Electrical } as Estimate);
      spyOn(assembliesHelper, 'checkRegionWithIndustries').and.returnValue(true);

      const subject = TestBed.inject(ContentProviderFactory);

      let assembliesProviders;
      subject.assembliesContentProviders$.subscribe((providers) => (assembliesProviders = providers));

      expect(assembliesProviders).toEqual([assembliesContentProvider]);
    });

    [
      { estimateIndustry: DiscriminatorIndustry.Electrical },
      { estimateIndustry: DiscriminatorIndustry.Mechanical },
    ].forEach((testCase) => {
      it('should return Workbench assemblies content provider if customer have access to Workbench and is UK region', () => {
        const assembliesContentProvider = TestBed.inject(AssembliesContentProvider);
        assembliesContentProvider.providerKey = Catalog.Assemblies;
        const assemblyLibraryContentProvider = TestBed.inject(AssemblyLibraryContentProvider);
        assemblyLibraryContentProvider.providerKey = Catalog.AssemblyLibrary;

        const trimbleLicense = {
          features: [FEA_MEP_CRAFTTABLE],
        } as TrimbleLicense;

        const applicationSettings = TestBed.inject(ApplicationSettingsFacade);
        const licenseFacade = TestBed.inject(LicenseFacade);
        const estimatesFacade = TestBed.inject(EstimatesFacade);
        const assembliesHelper: AssembliesHelper = TestBed.inject(AssembliesHelper);

        applicationSettings.applicationSettings$ = of({ region: Discriminator.UK } as ApplicationSettings);
        licenseFacade.featureCraftTableAssembly$ = of(true);
        licenseFacade.license$ = of(trimbleLicense);
        estimatesFacade.selectedEstimate$ = of({ industry: testCase.estimateIndustry } as Estimate);
        spyOn(assembliesHelper, 'checkRegionWithIndustries').and.returnValue(true);

        const subject = TestBed.inject(ContentProviderFactory);

        let assembliesProviders;
        subject.assembliesContentProviders$.subscribe((providers) => (assembliesProviders = providers));

        expect(assembliesProviders).toEqual([assemblyLibraryContentProvider]);
      });
    });

    [
      { estimateIndustry: DiscriminatorIndustry.Electrical },
      { estimateIndustry: DiscriminatorIndustry.Mechanical },
    ].forEach((testCase) => {
      it('should return no assemblies content provider if customer does not have access to Workbench and is UK region', () => {
        const assembliesContentProvider = TestBed.inject(AssembliesContentProvider);
        assembliesContentProvider.providerKey = Catalog.Assemblies;
        const assemblyLibraryContentProvider = TestBed.inject(AssemblyLibraryContentProvider);
        assemblyLibraryContentProvider.providerKey = Catalog.AssemblyLibrary;

        const trimbleLicense = {
          features: ['FEA-MEP-CORE'],
        } as TrimbleLicense;

        const applicationSettings = TestBed.inject(ApplicationSettingsFacade);
        const licenseFacade = TestBed.inject(LicenseFacade);
        const estimatesFacade = TestBed.inject(EstimatesFacade);
        const assembliesHelper: AssembliesHelper = TestBed.inject(AssembliesHelper);

        applicationSettings.applicationSettings$ = of({ region: Discriminator.UK } as ApplicationSettings);
        licenseFacade.featureCraftTableAssembly$ = of(false);
        licenseFacade.license$ = of(trimbleLicense);
        estimatesFacade.selectedEstimate$ = of({ industry: testCase.estimateIndustry } as Estimate);
        spyOn(assembliesHelper, 'checkRegionWithIndustries').and.returnValue(true);

        const subject = TestBed.inject(ContentProviderFactory);

        let assembliesProviders;
        subject.assembliesContentProviders$.subscribe((providers) => (assembliesProviders = providers));

        expect(assembliesProviders).toEqual([]);
      });
    });
  });

  describe('hvacContentProviders$', () => {
    it('should return both HVAC content providers if the HVAC Industry feature is enabled', () => {
      const hvacRectangularProvider = TestBed.inject(DiscoveryHvacRectangularProvider);
      hvacRectangularProvider.providerKey = 'rectangular';
      const hvacRoundProvider = TestBed.inject(DiscoveryHvacRoundProvider);
      hvacRoundProvider.providerKey = 'round';
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.featureHvacIndustry$ = of(true);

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
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.featureHvacIndustry$ = of(false);

      const subject = TestBed.inject(ContentProviderFactory);

      let hvacProviders;
      subject.hvacContentProviders$.subscribe((providers) => (hvacProviders = providers));

      expect(hvacProviders).toEqual([]);
    });
  });

  describe('libraryTakeoffProviders', () => {
    it('should return Building Data and Item Library providers if the Takeoff Refactor feature is enabled for non-Swiss customers', () => {
      const buildingDataContentProvider = TestBed.inject(BuildingDataContentProvider);
      const itemLibraryContentProvider = TestBed.inject(ItemLibraryContentProvider);
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.featureDevRefactorTakeoff$ = of(true);
      licenseFacade.isCHLicenseFlag$ = of(false);

      const subject = TestBed.inject(ContentProviderFactory);

      let providers;
      subject.libraryTakeoffProviders$.subscribe((configs) => (providers = configs));

      expect(providers).toEqual([buildingDataContentProvider, itemLibraryContentProvider]);
    });

    it('should return no search providers if the Takeoff Refactor feature is NOT enabled for non-Swiss customers', () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.featureDevRefactorTakeoff$ = of(false);
      licenseFacade.isCHLicenseFlag$ = of(false);

      const subject = TestBed.inject(ContentProviderFactory);

      let providers;
      subject.libraryTakeoffProviders$.subscribe((configs) => (providers = configs));

      expect(providers).toEqual([]);
    });

    it('should return Luckins IGH provider if the Takeoff Refactor feature is enabled for Swiss customers', () => {
      const luckinsIghProvider = TestBed.inject(LuckinsIghContentProvider);
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.featureDevRefactorTakeoff$ = of(true);
      licenseFacade.isCHLicenseFlag$ = of(true);

      const subject = TestBed.inject(ContentProviderFactory);

      let providers;
      subject.libraryTakeoffProviders$.subscribe((configs) => (providers = configs));

      expect(providers).toEqual([luckinsIghProvider]);
    });

    it('should return no search providers if the Takeoff Refactor feature is NOT enabled for Swiss customers', () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.featureDevRefactorTakeoff$ = of(false);
      licenseFacade.isCHLicenseFlag$ = of(true);

      const subject = TestBed.inject(ContentProviderFactory);

      let providers;
      subject.libraryTakeoffProviders$.subscribe((configs) => (providers = configs));

      expect(providers).toEqual([]);
    });
  });

  describe('contentProviders$', () => {
    it('should ALWAYS return the Luckins provider and Item Library Provider when the license is UK and featureTopazDiscoveryUK is not available', () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.isUkLicenseFlag$ = of(true);
      licenseFacade.isCHLicenseFlag$ = of(false);
      licenseFacade.featureTopazDiscovery$ = of(false);
      licenseFacade.featureTopazDiscoveryUK$ = of(false);
      licenseFacade.featureCraftTableAssembly$ = of(false);

      const luckinsContentProvider = TestBed.inject(LuckinsContentProvider);
      luckinsContentProvider.providerKey = Catalog.Luckins;

      const estimateFacade = TestBed.inject(EstimatesFacade);
      estimateFacade.selectedEstimate$ = of(<any>{ industry: DiscriminatorIndustry.Electrical });

      const subject = TestBed.inject(ContentProviderFactory);

      // Act
      let allProviders;
      subject.contentProviders$.subscribe((providers) => (allProviders = providers));

      // Assert
      expect(allProviders).toEqual([luckinsContentProvider, mockItemLibraryContentProvider]);
    });

    it('should ALWAYS return the dicoveryUKElectrical provider and Item Library Provider when the license is UK and featureTopazDiscoveryUK is available', () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.isUkLicenseFlag$ = of(true);
      licenseFacade.isCHLicenseFlag$ = of(false);
      licenseFacade.featureTopazDiscovery$ = of(false);
      licenseFacade.featureTopazDiscoveryUK$ = of(true);
      licenseFacade.featureCraftTableAssembly$ = of(false);

      const discoveryUKElectricalContentProvider = TestBed.inject(DiscoveryUKElectricalContentProvider);
      discoveryUKElectricalContentProvider.providerKey = Catalog.TopazNaElectrical;

      const estimateFacade = TestBed.inject(EstimatesFacade);
      estimateFacade.selectedEstimate$ = of(<any>{ industry: DiscriminatorIndustry.Electrical });

      const subject = TestBed.inject(ContentProviderFactory);

      // Act
      let allProviders;
      subject.contentProviders$.subscribe((providers) => (allProviders = providers));

      // Assert
      expect(allProviders).toEqual([discoveryUKElectricalContentProvider, mockItemLibraryContentProvider]);
    });

    [true, false].forEach((isTopazDiscoveryUKEnabled) => {
      it(`should return the AssemblyLibraryContentProvider when 
        have UK license,
        access to craft table feature is enabled and 
        feature Topaz Discovery is ${isTopazDiscoveryUKEnabled}`, (done) => {
        const licenseFacade = TestBed.inject(LicenseFacade);
        licenseFacade.isUkLicenseFlag$ = of(true);
        licenseFacade.isCHLicenseFlag$ = of(false);
        licenseFacade.featureTopazDiscovery$ = of(isTopazDiscoveryUKEnabled);
        licenseFacade.featureCraftTableAssembly$ = of(true);

        const appSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
        appSettingsFacade.applicationSettings$ = of({ region: Discriminator.CA } as ApplicationSettings);

        const estimateFacade = TestBed.inject(EstimatesFacade);
        estimateFacade.selectedEstimate$ = of({ industry: DiscriminatorIndustry.Electrical } as Estimate);

        const assemblyLibraryContentProvider = TestBed.inject(AssemblyLibraryContentProvider);
        assemblyLibraryContentProvider.providerKey = Catalog.AssemblyLibrary;

        const subject = TestBed.inject(ContentProviderFactory);

        // Act
        subject.contentProviders$.subscribe((providers) => {
          // Assert
          expect(providers.length).toEqual(3);
          const assemblyLibrary = providers.find((item) => item.providerKey === Catalog.AssemblyLibrary);
          expect(assemblyLibrary).toEqual(assemblyLibraryContentProvider);
          done();
        });
      });
    });

    it('should ALWAYS return the Luckins IGH provider and Item Library Provider when the license is Swiss', () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.isCHLicenseFlag$ = of(true);
      licenseFacade.featureTopazDiscovery$ = of(false);
      licenseFacade.featureCraftTableAssembly$ = of(false);

      const luckinsIghContentProvider = TestBed.inject(LuckinsIghContentProvider);
      luckinsIghContentProvider.providerKey = Catalog.LuckinsIGH;

      const estimateFacade = TestBed.inject(EstimatesFacade);
      estimateFacade.selectedEstimate$ = of(<any>{ industry: DiscriminatorIndustry.Electrical });

      const subject = TestBed.inject(ContentProviderFactory);

      // Act
      let providers;
      subject.contentProviders$.subscribe((p) => (providers = p));

      // Assert
      expect(providers).toEqual([luckinsIghContentProvider, mockItemLibraryContentProvider]);
    });

    it(`should return the
          Topaz Electrical (CA) provider
          Item Library Provider
          Assemblies Provider
        when the when the license is non-eu and the estimate industry is Electrical`, () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.isCHLicenseFlag$ = of(false);
      licenseFacade.featureTopazDiscovery$ = of(false);
      licenseFacade.featureCraftTableAssembly$ = of(false);

      const appSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      appSettingsFacade.applicationSettings$ = of(<any>{ region: Discriminator.CA });

      const estimateFacade = TestBed.inject(EstimatesFacade);
      estimateFacade.selectedEstimate$ = of(<any>{ industry: DiscriminatorIndustry.Electrical });

      const topazElecContentProvider = TestBed.inject(TopazCaElectricalContentProvider);
      topazElecContentProvider.providerKey = Catalog.TopazNaElectrical;

      const assemblyLibraryContentProvider = TestBed.inject(AssemblyLibraryContentProvider);
      assemblyLibraryContentProvider.providerKey = Catalog.AssemblyLibrary;

      const assembliesContentProvider = TestBed.inject(AssembliesContentProvider);
      assembliesContentProvider.providerKey = Catalog.Assemblies;

      const subject = TestBed.inject(ContentProviderFactory);

      // Act
      let provider;
      subject.contentProviders$.subscribe((p) => (provider = p));

      // Assert
      expect(provider).toEqual([topazElecContentProvider, assembliesContentProvider, mockItemLibraryContentProvider]);
    });

    it(`should return the
          Topaz Electrical (CA) provider
          Item Library Provider
          Assemblies Provider
        when the when the license is non-eu and the estimate industry is Electrical
        and the Assembly Library provider is the craft table feature is enabled`, () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.isCHLicenseFlag$ = of(false);
      licenseFacade.featureTopazDiscovery$ = of(false);
      licenseFacade.featureCraftTableAssembly$ = of(true);

      const appSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      appSettingsFacade.applicationSettings$ = of(<any>{ region: Discriminator.CA });

      const estimateFacade = TestBed.inject(EstimatesFacade);
      estimateFacade.selectedEstimate$ = of(<any>{ industry: DiscriminatorIndustry.Electrical });

      const topazElecContentProvider = TestBed.inject(TopazCaElectricalContentProvider);
      topazElecContentProvider.providerKey = Catalog.TopazNaElectrical;

      const assemblyLibraryContentProvider = TestBed.inject(AssemblyLibraryContentProvider);
      assemblyLibraryContentProvider.providerKey = Catalog.AssemblyLibrary;

      const assembliesContentProvider = TestBed.inject(AssembliesContentProvider);
      assembliesContentProvider.providerKey = Catalog.Assemblies;

      const subject = TestBed.inject(ContentProviderFactory);

      // Act
      let provider;
      subject.contentProviders$.subscribe((p) => (provider = p));

      // Assert
      expect(provider).toEqual([
        topazElecContentProvider,
        assembliesContentProvider,
        assemblyLibraryContentProvider,
        mockItemLibraryContentProvider,
      ]);
    });

    it(`should return the
          Topaz Electrical (US) provider
          Item Library Provider
          Assemblies Provider
        when the license is non-eu and the estimate industry is Electrical
        `, () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.isCHLicenseFlag$ = of(false);
      licenseFacade.featureTopazDiscovery$ = of(false);
      licenseFacade.featureCraftTableAssembly$ = of(false);

      const appSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      appSettingsFacade.applicationSettings$ = of(<any>{ region: Discriminator.US });

      const estimateFacade = TestBed.inject(EstimatesFacade);
      estimateFacade.selectedEstimate$ = of(<any>{ industry: DiscriminatorIndustry.Electrical });

      const topazElecContentProvider = TestBed.inject(TopazUsElectricalContentProvider);
      topazElecContentProvider.providerKey = Catalog.TopazNaElectrical;

      const assemblyLibraryContentProvider = TestBed.inject(AssemblyLibraryContentProvider);
      assemblyLibraryContentProvider.providerKey = Catalog.AssemblyLibrary;

      const assembliesContentProvider = TestBed.inject(AssembliesContentProvider);
      assembliesContentProvider.providerKey = Catalog.Assemblies;

      const subject = TestBed.inject(ContentProviderFactory);

      // Act
      let provider;
      subject.contentProviders$.subscribe((p) => (provider = p));

      // Assert
      expect(provider).toEqual([topazElecContentProvider, assembliesContentProvider, mockItemLibraryContentProvider]);
    });

    it(`should return the
    Topaz Electrical (US) provider
    Item Library Provider
    Assemblies Provider
  when the license is non-eu and the estimate industry is Electrical
  And the Assembly library provider if the craft table feature is enabled
  `, () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.isCHLicenseFlag$ = of(false);
      licenseFacade.featureTopazDiscovery$ = of(false);
      licenseFacade.featureCraftTableAssembly$ = of(true);

      const appSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      appSettingsFacade.applicationSettings$ = of(<any>{ region: Discriminator.US });

      const estimateFacade = TestBed.inject(EstimatesFacade);
      estimateFacade.selectedEstimate$ = of(<any>{ industry: DiscriminatorIndustry.Electrical });

      const topazElecContentProvider = TestBed.inject(TopazUsElectricalContentProvider);
      topazElecContentProvider.providerKey = Catalog.TopazNaElectrical;

      const assemblyLibraryContentProvider = TestBed.inject(AssemblyLibraryContentProvider);
      assemblyLibraryContentProvider.providerKey = Catalog.AssemblyLibrary;

      const assembliesContentProvider = TestBed.inject(AssembliesContentProvider);
      assembliesContentProvider.providerKey = Catalog.Assemblies;

      const subject = TestBed.inject(ContentProviderFactory);

      // Act
      let provider;
      subject.contentProviders$.subscribe((p) => (provider = p));

      // Assert
      expect(provider).toEqual([
        topazElecContentProvider,
        assembliesContentProvider,
        assemblyLibraryContentProvider,
        mockItemLibraryContentProvider,
      ]);
    });

    it(`should return the
          Discovery NA Electrical provider
          Item Library Provider
          assemblies provider
        when the when the license is non-eu and the estimate industry is Electrical`, () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.isCHLicenseFlag$ = of(false);
      licenseFacade.featureTopazDiscovery$ = of(true);
      licenseFacade.featureCraftTableAssembly$ = of(false);

      const appSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      appSettingsFacade.applicationSettings$ = of(<any>{ region: Discriminator.US });

      const estimateFacade = TestBed.inject(EstimatesFacade);
      estimateFacade.selectedEstimate$ = of(<any>{ industry: DiscriminatorIndustry.Electrical });

      const discoveryNAElectricalProvider = TestBed.inject(DiscoveryNAElectricalContentProvider);
      discoveryNAElectricalProvider.providerKey = Catalog.TopazNaElectrical;

      const assemblyLibraryContentProvider = TestBed.inject(AssemblyLibraryContentProvider);
      assemblyLibraryContentProvider.providerKey = Catalog.AssemblyLibrary;

      const assembliesContentProvider = TestBed.inject(AssembliesContentProvider);
      assembliesContentProvider.providerKey = Catalog.Assemblies;

      const subject = TestBed.inject(ContentProviderFactory);

      // Act
      let provider;
      subject.contentProviders$.subscribe((p) => (provider = p));

      // Assert
      expect(provider).toEqual([
        discoveryNAElectricalProvider,
        assembliesContentProvider,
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
      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.isCHLicenseFlag$ = of(false);
      licenseFacade.featureTopazDiscovery$ = of(true);
      licenseFacade.featureCraftTableAssembly$ = of(true);

      const appSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      appSettingsFacade.applicationSettings$ = of(<any>{ region: Discriminator.US });

      const estimateFacade = TestBed.inject(EstimatesFacade);
      estimateFacade.selectedEstimate$ = of(<any>{ industry: DiscriminatorIndustry.Electrical });

      const discoveryNAElectricalProvider = TestBed.inject(DiscoveryNAElectricalContentProvider);
      discoveryNAElectricalProvider.providerKey = Catalog.TopazNaElectrical;

      const assemblyLibraryContentProvider = TestBed.inject(AssemblyLibraryContentProvider);
      assemblyLibraryContentProvider.providerKey = Catalog.AssemblyLibrary;

      const assembliesContentProvider = TestBed.inject(AssembliesContentProvider);
      assembliesContentProvider.providerKey = Catalog.Assemblies;

      const subject = TestBed.inject(ContentProviderFactory);

      // Act
      let provider;
      subject.contentProviders$.subscribe((p) => (provider = p));

      // Assert
      expect(provider).toEqual([
        discoveryNAElectricalProvider,
        assembliesContentProvider,
        assemblyLibraryContentProvider,
        mockItemLibraryContentProvider,
      ]);
    });

    it('should return the Building Data provider and Item Library Provider when the license is non-eu and the estimate industry is Mechanical', () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.isCHLicenseFlag$ = of(false);
      licenseFacade.featureTopazDiscovery$ = of(false);
      licenseFacade.featureCraftTableAssembly$ = of(false);

      const buildingDataContentProvider = TestBed.inject(BuildingDataContentProvider);
      buildingDataContentProvider.providerKey = Catalog.BuildingData;
      const subject = TestBed.inject(ContentProviderFactory);

      // Act
      let provider;
      subject.contentProviders$.subscribe((p) => (provider = p));

      // Assert
      expect(provider).toEqual([buildingDataContentProvider, mockItemLibraryContentProvider]);
    });
  });

  describe('libraryContentProviders$', () => {
    it('should ALWAYS return the Luckins provider and Item Library Provider when the license is UK and the featureTopazDiscoveryUK is not available', () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.isUkLicenseFlag$ = of(true);
      licenseFacade.isCHLicenseFlag$ = of(false);
      licenseFacade.featureTopazDiscovery$ = of(false);
      licenseFacade.featureTopazDiscoveryUK$ = of(false);
      licenseFacade.featureCraftTableAssembly$ = of(false);
      licenseFacade.featureImproveFavorites$ = of(false);

      const luckinsContentProvider = TestBed.inject(LuckinsContentProvider);
      luckinsContentProvider.providerKey = Catalog.Luckins;

      const estimateFacade = TestBed.inject(EstimatesFacade);
      estimateFacade.selectedEstimate$ = of(<any>{ industry: DiscriminatorIndustry.Electrical });

      const subject = TestBed.inject(ContentProviderFactory);

      // Act
      let allProviders;
      subject.libraryContentProviders$.subscribe((providers) => (allProviders = providers));

      // Assert
      expect(allProviders).toEqual([luckinsContentProvider, mockItemLibraryContentProvider]);
    });

    it('should ALWAYS return the Luckins IGH provider and Item Library Provider when the license is Swiss', () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.isCHLicenseFlag$ = of(true);
      licenseFacade.featureTopazDiscovery$ = of(false);
      licenseFacade.featureCraftTableAssembly$ = of(false);

      const luckinsIghContentProvider = TestBed.inject(LuckinsIghContentProvider);
      luckinsIghContentProvider.providerKey = Catalog.LuckinsIGH;

      const estimateFacade = TestBed.inject(EstimatesFacade);
      estimateFacade.selectedEstimate$ = of(<any>{ industry: DiscriminatorIndustry.Electrical });

      const subject = TestBed.inject(ContentProviderFactory);

      // Act
      let providers;
      subject.libraryContentProviders$.subscribe((p) => (providers = p));

      // Assert
      expect(providers).toEqual([luckinsIghContentProvider, mockItemLibraryContentProvider]);
    });

    it(`should return the
          Topaz Electrical (CA) provider
          Item Library Provider
        when the when the license is non-eu and the estimate industry is Electrical`, () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.isCHLicenseFlag$ = of(false);
      licenseFacade.featureTopazDiscovery$ = of(false);
      licenseFacade.featureCraftTableAssembly$ = of(false);

      const appSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      appSettingsFacade.applicationSettings$ = of(<any>{ region: Discriminator.CA });

      const estimateFacade = TestBed.inject(EstimatesFacade);
      estimateFacade.selectedEstimate$ = of(<any>{ industry: DiscriminatorIndustry.Electrical });

      const topazElecContentProvider = TestBed.inject(TopazCaElectricalContentProvider);
      topazElecContentProvider.providerKey = Catalog.TopazNaElectrical;

      const assemblyLibraryContentProvider = TestBed.inject(AssemblyLibraryContentProvider);
      assemblyLibraryContentProvider.providerKey = Catalog.AssemblyLibrary;

      const assembliesContentProvider = TestBed.inject(AssembliesContentProvider);
      assembliesContentProvider.providerKey = Catalog.Assemblies;

      const subject = TestBed.inject(ContentProviderFactory);

      // Act
      let provider;
      subject.libraryContentProviders$.subscribe((p) => (provider = p));

      // Assert
      expect(provider).toEqual([topazElecContentProvider, mockItemLibraryContentProvider]);
    });

    it(`should return the
          Topaz Electrical (US) provider
          Item Library Provider
        when the license is non-eu and the estimate industry is Electrical`, () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.isCHLicenseFlag$ = of(false);
      licenseFacade.featureTopazDiscovery$ = of(false);
      licenseFacade.featureCraftTableAssembly$ = of(false);

      const appSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      appSettingsFacade.applicationSettings$ = of(<any>{ region: Discriminator.US });

      const estimateFacade = TestBed.inject(EstimatesFacade);
      estimateFacade.selectedEstimate$ = of(<any>{ industry: DiscriminatorIndustry.Electrical });

      const topazElecContentProvider = TestBed.inject(TopazUsElectricalContentProvider);
      topazElecContentProvider.providerKey = Catalog.TopazNaElectrical;

      const assemblyLibraryContentProvider = TestBed.inject(AssemblyLibraryContentProvider);
      assemblyLibraryContentProvider.providerKey = Catalog.AssemblyLibrary;

      const assembliesContentProvider = TestBed.inject(AssembliesContentProvider);
      assembliesContentProvider.providerKey = Catalog.Assemblies;

      const subject = TestBed.inject(ContentProviderFactory);

      // Act
      let provider;
      subject.libraryContentProviders$.subscribe((p) => (provider = p));

      // Assert
      expect(provider).toEqual([topazElecContentProvider, mockItemLibraryContentProvider]);
    });

    it(`should return the
          Topaz Electrical (US) provider
          Item Library Provider
        when the license is non-eu and the estimate industry is Electrical`, () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.isCHLicenseFlag$ = of(false);
      licenseFacade.featureTopazDiscovery$ = of(false);
      licenseFacade.featureCraftTableAssembly$ = of(true);

      const appSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      appSettingsFacade.applicationSettings$ = of(<any>{ region: Discriminator.US });

      const estimateFacade = TestBed.inject(EstimatesFacade);
      estimateFacade.selectedEstimate$ = of(<any>{ industry: DiscriminatorIndustry.Electrical });

      const topazElecContentProvider = TestBed.inject(TopazUsElectricalContentProvider);
      topazElecContentProvider.providerKey = Catalog.TopazNaElectrical;

      const assemblyLibraryContentProvider = TestBed.inject(AssemblyLibraryContentProvider);
      assemblyLibraryContentProvider.providerKey = Catalog.AssemblyLibrary;

      const assembliesContentProvider = TestBed.inject(AssembliesContentProvider);
      assembliesContentProvider.providerKey = Catalog.Assemblies;

      const subject = TestBed.inject(ContentProviderFactory);

      // Act
      let provider;
      subject.libraryContentProviders$.subscribe((p) => (provider = p));

      // Assert
      expect(provider).toEqual([topazElecContentProvider, mockItemLibraryContentProvider]);
    });

    it(`should return the
          Discovery NA Electrical provider
          Item Library Provider
        when the when the license is non-eu and the estimate industry is Electrical`, () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.isCHLicenseFlag$ = of(false);
      licenseFacade.featureTopazDiscovery$ = of(true);
      licenseFacade.featureCraftTableAssembly$ = of(false);

      const appSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      appSettingsFacade.applicationSettings$ = of(<any>{ region: Discriminator.US });

      const estimateFacade = TestBed.inject(EstimatesFacade);
      estimateFacade.selectedEstimate$ = of(<any>{ industry: DiscriminatorIndustry.Electrical });

      const discoveryNAElectricalProvider = TestBed.inject(DiscoveryNAElectricalContentProvider);
      discoveryNAElectricalProvider.providerKey = Catalog.TopazNaElectrical;

      const assemblyLibraryContentProvider = TestBed.inject(AssemblyLibraryContentProvider);
      assemblyLibraryContentProvider.providerKey = Catalog.AssemblyLibrary;

      const assembliesContentProvider = TestBed.inject(AssembliesContentProvider);
      assembliesContentProvider.providerKey = Catalog.Assemblies;

      const subject = TestBed.inject(ContentProviderFactory);

      // Act
      let provider;
      subject.libraryContentProviders$.subscribe((p) => (provider = p));

      // Assert
      expect(provider).toEqual([discoveryNAElectricalProvider, mockItemLibraryContentProvider]);
    });

    it(`should return the
          Discovery NA Electrical provider
          Item Library Provider
        when the when the license is non-eu and the estimate industry is Electrical`, () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.isCHLicenseFlag$ = of(false);
      licenseFacade.featureTopazDiscovery$ = of(true);
      licenseFacade.featureCraftTableAssembly$ = of(true);

      const appSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      appSettingsFacade.applicationSettings$ = of(<any>{ region: Discriminator.US });

      const estimateFacade = TestBed.inject(EstimatesFacade);
      estimateFacade.selectedEstimate$ = of(<any>{ industry: DiscriminatorIndustry.Electrical });

      const discoveryNAElectricalProvider = TestBed.inject(DiscoveryNAElectricalContentProvider);
      discoveryNAElectricalProvider.providerKey = Catalog.TopazNaElectrical;

      const assemblyLibraryContentProvider = TestBed.inject(AssemblyLibraryContentProvider);
      assemblyLibraryContentProvider.providerKey = Catalog.AssemblyLibrary;

      const assembliesContentProvider = TestBed.inject(AssembliesContentProvider);
      assembliesContentProvider.providerKey = Catalog.Assemblies;

      const subject = TestBed.inject(ContentProviderFactory);

      // Act
      let provider;
      subject.libraryContentProviders$.subscribe((p) => (provider = p));

      // Assert
      expect(provider).toEqual([discoveryNAElectricalProvider, mockItemLibraryContentProvider]);
    });

    it('should return the Building Data provider and Item Library Provider when the license is non-eu and the estimate industry is Mechanical', () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.isCHLicenseFlag$ = of(false);
      licenseFacade.featureTopazDiscovery$ = of(false);
      licenseFacade.featureCraftTableAssembly$ = of(false);

      const buildingDataContentProvider = TestBed.inject(BuildingDataContentProvider);
      buildingDataContentProvider.providerKey = Catalog.BuildingData;
      const subject = TestBed.inject(ContentProviderFactory);

      // Act
      let provider;
      subject.libraryContentProviders$.subscribe((p) => (provider = p));

      // Assert
      expect(provider).toEqual([buildingDataContentProvider, mockItemLibraryContentProvider]);
    });
  });

  describe('favoriteItemsContentProviders$', () => {
    it('should ALWAYS return the Luckins provider and Item Library Provider when the license is UK and featureTopazDiscoveryUK is not available', () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.isUkLicenseFlag$ = of(true);
      licenseFacade.isCHLicenseFlag$ = of(false);
      licenseFacade.featureTopazDiscovery$ = of(false);
      licenseFacade.featureTopazDiscoveryUK$ = of(false);
      licenseFacade.featureCraftTableAssembly$ = of(false);
      licenseFacade.featureImproveFavorites$ = of(false);

      const luckinsContentProvider = TestBed.inject(LuckinsContentProvider);
      luckinsContentProvider.providerKey = Catalog.Luckins;

      const estimateFacade = TestBed.inject(EstimatesFacade);
      estimateFacade.selectedEstimate$ = of(<any>{ industry: DiscriminatorIndustry.Electrical });

      const subject = TestBed.inject(ContentProviderFactory);

      // Act
      let allProviders;
      subject.favoriteItemsContentProviders$.subscribe((providers) => (allProviders = providers));

      // Assert
      expect(allProviders).toEqual([luckinsContentProvider, mockItemLibraryContentProvider]);
    });

    it('should ALWAYS return the dicoveryUKElectrical provider and Item Library Provider when the license is UK and featureTopazDiscoveryUK is available', () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.isUkLicenseFlag$ = of(true);
      licenseFacade.isCHLicenseFlag$ = of(false);
      licenseFacade.featureTopazDiscovery$ = of(false);
      licenseFacade.featureTopazDiscoveryUK$ = of(true);
      licenseFacade.featureCraftTableAssembly$ = of(false);
      licenseFacade.featureImproveFavorites$ = of(false);

      const discoveryUKElectricalContentProvider = TestBed.inject(DiscoveryUKElectricalContentProvider);
      discoveryUKElectricalContentProvider.providerKey = Catalog.TopazNaElectrical;

      const estimateFacade = TestBed.inject(EstimatesFacade);
      estimateFacade.selectedEstimate$ = of(<any>{ industry: DiscriminatorIndustry.Electrical });

      const subject = TestBed.inject(ContentProviderFactory);

      // Act
      let allProviders;
      subject.favoriteItemsContentProviders$.subscribe((providers) => (allProviders = providers));

      // Assert
      expect(allProviders).toEqual([discoveryUKElectricalContentProvider, mockItemLibraryContentProvider]);
    });

    it('should ALWAYS return the Luckins IGH provider and Item Library Provider when the license is Swiss', () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.isCHLicenseFlag$ = of(true);
      licenseFacade.featureTopazDiscovery$ = of(false);
      licenseFacade.featureCraftTableAssembly$ = of(false);
      licenseFacade.featureImproveFavorites$ = of(false);

      const luckinsIghContentProvider = TestBed.inject(LuckinsIghContentProvider);
      luckinsIghContentProvider.providerKey = Catalog.LuckinsIGH;

      const estimateFacade = TestBed.inject(EstimatesFacade);
      estimateFacade.selectedEstimate$ = of(<any>{ industry: DiscriminatorIndustry.Electrical });

      const subject = TestBed.inject(ContentProviderFactory);

      // Act
      let providers;
      subject.favoriteItemsContentProviders$.subscribe((p) => (providers = p));

      // Assert
      expect(providers).toEqual([luckinsIghContentProvider, mockItemLibraryContentProvider]);
    });

    it(`should return the Topaz Electrical (CA) provider, Assembly provider, Assembly library provider and Item Library
      Provider when the when the license is non-eu and the selected Favorite industry is Electrical`, () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.isCHLicenseFlag$ = of(false);
      licenseFacade.featureTopazDiscovery$ = of(false);
      licenseFacade.featureCraftTableAssembly$ = of(true);
      licenseFacade.featureImproveFavorites$ = of(false);

      const appSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      appSettingsFacade.applicationSettings$ = of(<any>{ region: Discriminator.CA });

      const itemManagerFacade = TestBed.inject(ItemManagerFacade);
      itemManagerFacade.selectedFavorite$ = of(<any>{ industry: DiscriminatorIndustry.Electrical });

      const assemblyLibraryContentProvider = TestBed.inject(AssemblyLibraryContentProvider);
      assemblyLibraryContentProvider.providerKey = Catalog.AssemblyLibrary;

      const topazElecContentProvider = TestBed.inject(TopazCaElectricalContentProvider);
      topazElecContentProvider.providerKey = Catalog.TopazNaElectrical;

      const subject = TestBed.inject(ContentProviderFactory);

      // Act
      let provider;
      subject.favoriteItemsContentProviders$.subscribe((p) => (provider = p));

      // Assert
      expect(provider).toEqual([
        topazElecContentProvider,
        discoveryAssembliesContentProvider,
        assemblyLibraryContentProvider,
        mockItemLibraryContentProvider,
      ]);
    });

    it('should return the Topaz Electrical (US) provider, Assembly Provider, Assembly library provider and Item Library Provider when the license is non-eu and the selected Favorite industry is Electrical', () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.isCHLicenseFlag$ = of(false);
      licenseFacade.featureTopazDiscovery$ = of(false);
      licenseFacade.featureCraftTableAssembly$ = of(true);
      licenseFacade.featureImproveFavorites$ = of(false);

      const assemblyLibraryContentProvider = TestBed.inject(AssemblyLibraryContentProvider);
      assemblyLibraryContentProvider.providerKey = Catalog.AssemblyLibrary;

      const appSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      appSettingsFacade.applicationSettings$ = of(<any>{ region: Discriminator.US });

      const itemManagerFacade = TestBed.inject(ItemManagerFacade);
      itemManagerFacade.selectedFavorite$ = of(<any>{ industry: DiscriminatorIndustry.Electrical });

      const topazElecContentProvider = TestBed.inject(TopazUsElectricalContentProvider);
      topazElecContentProvider.providerKey = Catalog.TopazNaElectrical;

      const subject = TestBed.inject(ContentProviderFactory);

      // Act
      let provider;
      subject.favoriteItemsContentProviders$.subscribe((p) => (provider = p));

      // Assert
      expect(provider).toEqual([
        topazElecContentProvider,
        discoveryAssembliesContentProvider,
        assemblyLibraryContentProvider,
        mockItemLibraryContentProvider,
      ]);
    });

    it('should return the Discovery NA Electrical provider, Assembly Provider, Assembly library provider and Item Library Provider when the when the license is non-eu and the selected Favorite industry is Electrical', () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.isCHLicenseFlag$ = of(false);
      licenseFacade.featureTopazDiscovery$ = of(true);
      licenseFacade.featureCraftTableAssembly$ = of(true);
      licenseFacade.featureImproveFavorites$ = of(false);

      const assemblyLibraryContentProvider = TestBed.inject(AssemblyLibraryContentProvider);
      assemblyLibraryContentProvider.providerKey = Catalog.AssemblyLibrary;

      const appSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      appSettingsFacade.applicationSettings$ = of(<any>{ region: Discriminator.US });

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
        assemblyLibraryContentProvider,
        mockItemLibraryContentProvider,
      ]);
    });

    it(`should return the Discovery NA Electrical provider, Assembly Provider, and Item Library Provider but not the Assembly library provider
    when the license is non-eu and the selected Favorite industry is Electrical but featureCraftTableAssembly is not enabled`, () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.isCHLicenseFlag$ = of(false);
      licenseFacade.featureTopazDiscovery$ = of(true);
      licenseFacade.featureCraftTableAssembly$ = of(false);
      licenseFacade.featureImproveFavorites$ = of(false);

      const assemblyLibraryContentProvider = TestBed.inject(AssemblyLibraryContentProvider);
      assemblyLibraryContentProvider.providerKey = Catalog.AssemblyLibrary;

      const appSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      appSettingsFacade.applicationSettings$ = of(<any>{ region: Discriminator.US });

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
        mockItemLibraryContentProvider,
      ]);
    });

    it('should return the Building Data provider and Item Library Provider when the license is non-eu and the selected Favorite industry is Mechanical', () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.isCHLicenseFlag$ = of(false);
      licenseFacade.featureTopazDiscovery$ = of(false);
      licenseFacade.featureCraftTableAssembly$ = of(false);
      licenseFacade.featureImproveFavorites$ = of(false);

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
      it('should be included when TruEst_TopazDiscovery feature is enabled & the selected Favorite industry is Electrical and featureImproveFavorites is false ', () => {
        const licenseFacade = TestBed.inject(LicenseFacade);
        licenseFacade.isUkLicenseFlag$ = of(false);
        licenseFacade.isCHLicenseFlag$ = of(false);
        licenseFacade.featureTopazDiscovery$ = of(true);
        licenseFacade.featureCraftTableAssembly$ = of(false);
        licenseFacade.featureImproveFavorites$ = of(false);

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
        const licenseFacade = TestBed.inject(LicenseFacade);
        licenseFacade.isUkLicenseFlag$ = of(false);
        licenseFacade.isCHLicenseFlag$ = of(false);
        licenseFacade.featureTopazDiscovery$ = of(true);
        licenseFacade.featureCraftTableAssembly$ = of(false);
        licenseFacade.featureImproveFavorites$ = of(true);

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
        const licenseFacade = TestBed.inject(LicenseFacade);
        licenseFacade.isUkLicenseFlag$ = of(false);
        licenseFacade.isCHLicenseFlag$ = of(false);
        licenseFacade.featureTopazDiscovery$ = of(true);
        licenseFacade.featureCraftTableAssembly$ = of(false);
        licenseFacade.featureImproveFavorites$ = of(false);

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
        const licenseFacade = TestBed.inject(LicenseFacade);
        licenseFacade.isUkLicenseFlag$ = of(true);
        licenseFacade.isCHLicenseFlag$ = of(false);
        licenseFacade.featureTopazDiscovery$ = of(true);
        licenseFacade.featureCraftTableAssembly$ = of(false);
        licenseFacade.featureImproveFavorites$ = of(false);

        const itemManagerFacade = TestBed.inject(ItemManagerFacade);
        itemManagerFacade.selectedFavorite$ = of(<any>{ industry: DiscriminatorIndustry.Mechanical });

        const subject = TestBed.inject(ContentProviderFactory);

        // Act
        let providers: ContentProvider[];
        subject.favoriteItemsContentProviders$.subscribe((p) => (providers = p));

        // Assert
        expect(providers.find((p) => p.providerKey === 'assemblies')).toBeFalsy();
      });

      it('should NOT be included when the region is CH', () => {
        const licenseFacade = TestBed.inject(LicenseFacade);
        licenseFacade.isUkLicenseFlag$ = of(false);
        licenseFacade.isCHLicenseFlag$ = of(true);
        licenseFacade.featureTopazDiscovery$ = of(true);
        licenseFacade.featureCraftTableAssembly$ = of(false);
        licenseFacade.featureImproveFavorites$ = of(false);

        const itemManagerFacade = TestBed.inject(ItemManagerFacade);
        itemManagerFacade.selectedFavorite$ = of(<any>{ industry: DiscriminatorIndustry.Electrical });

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
