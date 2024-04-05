import { TestBed } from '@angular/core/testing';
import {
  Catalog,
  ContentProvider,
  Discriminator,
  DiscriminatorIndustry,
} from '@hcworkspace/data-models/estimate-models';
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
  RecommendedItemsContentProvider,
  AssembliesContentProvider,
  WorkbenchAssembliesContentProvider,
} from '@hcworkspace/hcui/content-providers/feature';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { ItemManagerFacade } from '@hcworkspace/hcui/item-manager/data-access';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { AssembliesFacade } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { EMPTY, of } from 'rxjs';
import { ContentProviderFactory } from './content-provider.factory';
import { MockService } from 'ng-mocks';
import { ApplicationSettings } from '@hcworkspace/shared/application-settings/model';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { RegionsIndustriesHelper } from '@hcworkspace/shared/estimating/utilities/regions-industries';
import { TOPAZ_ASSEMBLIES_PROVIDER_KEY } from '@hcworkspace/shared/estimating/content-provider/topaz-assemblies/model';
import { TrimbleLicense } from '@hcworkspace/shared/platform/mep-license/model';
import { WORKBENCH_ASSEMBLIES_PROVIDER_KEY } from '@hcworkspace/shared/estimating/content-provider/workbench-assemblies/model';
import { ItemLibraryContentProvider as ItemLibraryContentProviderNew } from '@hcworkspace/shared/estimating/content-provider/item-library/feature';

describe('ContentProviderFactory ', () => {
  let mockItemLibraryContentProvider;
  let discoveryAssembliesContentProvider;
  let assembliesFacade: AssembliesFacade;

  beforeEach(() => {
    const licenseFacadeStub = {
      featureItemManager$: of(true),
      featureHvacIndustry$: of(false),
      featureDevTopazDiscoveryNAMech$: of(false),
      license$: of({features: []} as TrimbleLicense),
      featureDevFavouritesNewUX$: EMPTY,
      featureItemLibraryNew$: of(false),
    };
    const appSettingsFacadeStub = {
      applicationSettings$: of(<any>{}),
    };
    const buildingDataContentProvider = {};
    const itemLibraryContentProvider = {};
    const itemLibraryContentProviderNew = {};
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
    const workbenchAssembliesElectricalContentProvider = {};
    const workbenchAssembliesMechanicalContentProvider = {};
    const estimateFacade = {
      selectedEstimate$: of(<any>{}),
    };
    const itemManagerFacade = {
      selectedFavorite$: of(<any>{}),
    };
    const favoritesContentProvider = {};
    const assemblyFavoritesContentProvider = {};
    const recommendedItemsContentProvider = {};

    const regionsIndustriesHelperMock = {
      checkIfSelectedRegionAndIndustriesAreSupported() {
        return false;
      },
    };

    assembliesFacade = MockService(AssembliesFacade);
    spyOnAllFunctions(assembliesFacade);
    assembliesFacade.isRootFoldersLoaded$ = of(false);

    TestBed.configureTestingModule({
      providers: [
        ContentProviderFactory,
        { provide: EstimatesFacade, useFactory: () => estimateFacade },
        { provide: ItemManagerFacade, useFactory: () => itemManagerFacade },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
        { provide: ApplicationSettingsFacade, useFactory: () => appSettingsFacadeStub },
        { provide: BuildingDataContentProvider, useFactory: () => buildingDataContentProvider },
        { provide: ItemLibraryContentProvider, useFactory: () => itemLibraryContentProvider },
        { provide: ItemLibraryContentProviderNew, useFactory: () => itemLibraryContentProviderNew },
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
        {
          provide: WorkbenchAssembliesElectricalContentProvider,
          useFactory: () => workbenchAssembliesElectricalContentProvider,
        },
        {
          provide: WorkbenchAssembliesMechanicalContentProvider,
          useFactory: () => workbenchAssembliesMechanicalContentProvider,
        },
        { provide: DiscoveryHvacRectangularProvider, useFactory: () => hvacRectangularProvider },
        { provide: DiscoveryHvacRoundProvider, useFactory: () => hvacRoundProvider },
        {
          provide: RegionsIndustriesHelper,
          useFactory: () => MockService(RegionsIndustriesHelper, regionsIndustriesHelperMock),
        },
        { provide: AssembliesFacade, useValue: assembliesFacade },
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
    it('should return both of the assemblies content providers if customer has root folders loaded and NA Electrical', () => {
      const assembliesContentProvider = TestBed.inject(AssembliesNAContentProvider);
      assembliesContentProvider.providerKey = Catalog.Assemblies;
      const workbenchAssembliesElectricalContentProvider = TestBed.inject(WorkbenchAssembliesElectricalContentProvider);
      workbenchAssembliesElectricalContentProvider.providerKey = Catalog.AssemblyLibrary;
      const applicationSettings = TestBed.inject(ApplicationSettingsFacade);
      const estimatesFacade = TestBed.inject(EstimatesFacade);
      const regionsIndustriesHelper: RegionsIndustriesHelper = TestBed.inject(RegionsIndustriesHelper);
      applicationSettings.applicationSettings$ = of({ region: Discriminator.US } as ApplicationSettings);
      assembliesFacade.isRootFoldersLoaded$ = of(true);
      estimatesFacade.selectedEstimate$ = of({ industry: DiscriminatorIndustry.Electrical } as Estimate);
      spyOn(regionsIndustriesHelper, 'checkIfSelectedRegionAndIndustriesAreSupported').and.returnValue(true);
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.featureDevFavouritesNewUX$ = of(false);
      licenseFacade.license$ = of({ features: ['FEA-MEP-CRAFTTABLE'] } as TrimbleLicense);

      const subject = TestBed.inject(ContentProviderFactory);
      let assembliesProviders;
      subject.assembliesContentProviders$.subscribe((providers) => (assembliesProviders = providers));

      expect(assembliesProviders).toEqual([assembliesContentProvider, workbenchAssembliesElectricalContentProvider]);
    });

    it('should return both of the assemblies content providers if customer has root folders loaded with category search and NA Electrical with drilldown', () => {
      const assembliesContentProvider = TestBed.inject(AssembliesNAContentProvider);
      assembliesContentProvider.providerKey = Catalog.Assemblies;
      const workbenchAssembliesElectricalContentProvider = TestBed.inject(WorkbenchAssembliesElectricalContentProvider);
      workbenchAssembliesElectricalContentProvider.providerKey = Catalog.AssemblyLibrary;
      const applicationSettings = TestBed.inject(ApplicationSettingsFacade);
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.featureDevFavouritesNewUX$ = of(false);
      licenseFacade.license$ = of({ features: ['FEA-MEP-CRAFTTABLE'] } as TrimbleLicense);
      const estimatesFacade = TestBed.inject(EstimatesFacade);
      const regionsIndustriesHelper: RegionsIndustriesHelper = TestBed.inject(RegionsIndustriesHelper);
      applicationSettings.applicationSettings$ = of({ region: Discriminator.CA } as ApplicationSettings);
      assembliesFacade.isRootFoldersLoaded$ = of(true);
      estimatesFacade.selectedEstimate$ = of({ industry: DiscriminatorIndustry.Electrical } as Estimate);
      spyOn(regionsIndustriesHelper, 'checkIfSelectedRegionAndIndustriesAreSupported').and.returnValue(true);

      const subject = TestBed.inject(ContentProviderFactory);
      let assembliesProviders;
      subject.assembliesContentProviders$.subscribe((providers) => (assembliesProviders = providers));

      expect(assembliesProviders).toEqual([assembliesContentProvider, workbenchAssembliesElectricalContentProvider]);
    });

    it('should return workbench assemblies content providers if customer has root folders loaded with category search and NA Mechanical with drilldown', () => {
      const assembliesContentProvider = TestBed.inject(AssembliesNAContentProvider);
      assembliesContentProvider.providerKey = Catalog.Assemblies;
      const workbenchAssembliesMechanicalContentProvider = TestBed.inject(WorkbenchAssembliesMechanicalContentProvider);
      workbenchAssembliesMechanicalContentProvider.providerKey = Catalog.AssemblyLibrary;
      const applicationSettings = TestBed.inject(ApplicationSettingsFacade);
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.license$ = of({ features: ['FEA-MEP-CRAFTTABLE'] } as TrimbleLicense);
      licenseFacade.featureDevFavouritesNewUX$ = of(false);
      const estimatesFacade = TestBed.inject(EstimatesFacade);
      const regionsIndustriesHelper: RegionsIndustriesHelper = TestBed.inject(RegionsIndustriesHelper);
      applicationSettings.applicationSettings$ = of({ region: Discriminator.US } as ApplicationSettings);
      assembliesFacade.isRootFoldersLoaded$ = of(true);
      estimatesFacade.selectedEstimate$ = of({ industry: DiscriminatorIndustry.Mechanical } as Estimate);
      spyOn(regionsIndustriesHelper, 'checkIfSelectedRegionAndIndustriesAreSupported').and.returnValue(true);

      const subject = TestBed.inject(ContentProviderFactory);
      let assembliesProviders;
      subject.assembliesContentProviders$.subscribe((providers) => (assembliesProviders = providers));

      expect(assembliesProviders).toEqual([workbenchAssembliesMechanicalContentProvider]);
    });

    it('should return none of the assemblies content providers if customer has root folders loaded and NA Mechanical', () => {
      const assembliesContentProvider = TestBed.inject(AssembliesNAContentProvider);
      assembliesContentProvider.providerKey = Catalog.Assemblies;
      const workbenchAssembliesMechanicalContentProvider = TestBed.inject(WorkbenchAssembliesMechanicalContentProvider);
      workbenchAssembliesMechanicalContentProvider.providerKey = Catalog.AssemblyLibrary;
      const applicationSettings = TestBed.inject(ApplicationSettingsFacade);
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.featureDevFavouritesNewUX$ = of(false);
      const estimatesFacade = TestBed.inject(EstimatesFacade);
      const regionsIndustriesHelper: RegionsIndustriesHelper = TestBed.inject(RegionsIndustriesHelper);
      applicationSettings.applicationSettings$ = of({ region: Discriminator.US } as ApplicationSettings);
      assembliesFacade.isRootFoldersLoaded$ = of(true);
      estimatesFacade.selectedEstimate$ = of({ industry: DiscriminatorIndustry.Mechanical } as Estimate);
      spyOn(regionsIndustriesHelper, 'checkIfSelectedRegionAndIndustriesAreSupported').and.returnValue(false);

      const subject = TestBed.inject(ContentProviderFactory);
      let assembliesProviders;
      subject.assembliesContentProviders$.subscribe((providers) => (assembliesProviders = providers));

      expect(assembliesProviders).toEqual([]);
    });

    it('should return Trimble assemblies content provider if customer does not have root folders loaded and is NA Electrical', () => {
      const assembliesContentProvider = TestBed.inject(AssembliesNAContentProvider);
      assembliesContentProvider.providerKey = Catalog.Assemblies;
      const workbenchAssembliesElectricalContentProvider = TestBed.inject(WorkbenchAssembliesElectricalContentProvider);
      workbenchAssembliesElectricalContentProvider.providerKey = Catalog.AssemblyLibrary;
      const applicationSettings = TestBed.inject(ApplicationSettingsFacade);
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.featureDevFavouritesNewUX$ = of(false);
      const estimatesFacade = TestBed.inject(EstimatesFacade);
      const regionsIndustriesHelper: RegionsIndustriesHelper = TestBed.inject(RegionsIndustriesHelper);
      applicationSettings.applicationSettings$ = of({ region: Discriminator.US } as ApplicationSettings);
      assembliesFacade.isRootFoldersLoaded$ = of(false);
      estimatesFacade.selectedEstimate$ = of({ industry: DiscriminatorIndustry.Electrical } as Estimate);
      spyOn(regionsIndustriesHelper, 'checkIfSelectedRegionAndIndustriesAreSupported').and.returnValue(true);

      const subject = TestBed.inject(ContentProviderFactory);
      let assembliesProviders;
      subject.assembliesContentProviders$.subscribe((providers) => (assembliesProviders = providers));

      expect(assembliesProviders).toEqual([assembliesContentProvider]);
    });

    [DiscriminatorIndustry.Electrical, DiscriminatorIndustry.Mechanical].forEach((industry) => {
      it(`should return UK ${industry} Assemblies`, () => {
        const assembliesUKElectricalContentProvider = TestBed.inject(AssembliesUKElectricalContentProvider);
        assembliesUKElectricalContentProvider.providerKey = Catalog.Assemblies;
        const assembliesUKMechanicalContentProvider = TestBed.inject(AssembliesUKMechanicalContentProvider);
        assembliesUKMechanicalContentProvider.providerKey = Catalog.Assemblies;
        const applicationSettings = TestBed.inject(ApplicationSettingsFacade);
        const estimatesFacade = TestBed.inject(EstimatesFacade);
        applicationSettings.applicationSettings$ = of({ region: Discriminator.UK } as ApplicationSettings);
        assembliesFacade.isRootFoldersLoaded$ = of(false);
        estimatesFacade.selectedEstimate$ = of({ industry } as Estimate);
        const licenseFacade = TestBed.inject(LicenseFacade);
        licenseFacade.featureDevFavouritesNewUX$ = of(false);

        const subject = TestBed.inject(ContentProviderFactory);
        let assembliesProviders;
        subject.assembliesContentProviders$.subscribe((providers) => (assembliesProviders = providers));

        expect(assembliesProviders).toEqual([
          industry === DiscriminatorIndustry.Electrical
            ? assembliesUKElectricalContentProvider
            : assembliesUKMechanicalContentProvider,
        ]);
      });
    });

    [Discriminator.US, Discriminator.CA, Discriminator.UK].forEach((region) => {
      it(`should return single assemblies provider for any region when new favorites UX is enabled`, () => {
        const assembliesContentProvider = TestBed.inject(AssembliesContentProvider);
        assembliesContentProvider.providerKey = TOPAZ_ASSEMBLIES_PROVIDER_KEY;
        const applicationSettings = TestBed.inject(ApplicationSettingsFacade);
        const estimatesFacade = TestBed.inject(EstimatesFacade);
        applicationSettings.applicationSettings$ = of({ region } as ApplicationSettings);
        const assembliesFacade = TestBed.inject(AssembliesFacade);
        assembliesFacade.isRootFoldersLoaded$ = of(false);
        estimatesFacade.selectedEstimate$ = of({ industry: DiscriminatorIndustry.Electrical } as Estimate);
        const licenseFacade = TestBed.inject(LicenseFacade);
        licenseFacade.featureDevFavouritesNewUX$ = of(true);

        const subject = TestBed.inject(ContentProviderFactory);
        let assembliesProviders;
        subject.assembliesContentProviders$.subscribe((providers) => (assembliesProviders = providers));

        expect(assembliesProviders).toEqual([assembliesContentProvider]);
      });
    });

    [Discriminator.US, Discriminator.CA, Discriminator.UK].forEach((region) => {
      it(`should return single workbench assemblies provider for supported region when new favorites UX is enabled`, () => {
        const assembliesContentProvider = TestBed.inject(AssembliesContentProvider);
        assembliesContentProvider.providerKey = TOPAZ_ASSEMBLIES_PROVIDER_KEY;
        const workbenchAssembliesContentProvider = TestBed.inject(WorkbenchAssembliesContentProvider);
        workbenchAssembliesContentProvider.providerKey = WORKBENCH_ASSEMBLIES_PROVIDER_KEY;
        const applicationSettings = TestBed.inject(ApplicationSettingsFacade);
        const estimatesFacade = TestBed.inject(EstimatesFacade);
        applicationSettings.applicationSettings$ = of({ region } as ApplicationSettings);
        const assembliesFacade = TestBed.inject(AssembliesFacade);
        assembliesFacade.isRootFoldersLoaded$ = of(false);
        estimatesFacade.selectedEstimate$ = of({ industry: DiscriminatorIndustry.Electrical } as Estimate);
        const licenseFacade = TestBed.inject(LicenseFacade);
        licenseFacade.featureDevFavouritesNewUX$ = of(true);
        licenseFacade.license$ = of({ features: ['FEA-MEP-CRAFTTABLE'] } as TrimbleLicense);

        const subject = TestBed.inject(ContentProviderFactory);
        let assembliesProviders;
        subject.assembliesContentProviders$.subscribe((providers) => (assembliesProviders = providers));

        expect(assembliesProviders).toEqual([assembliesContentProvider, workbenchAssembliesContentProvider]);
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
    it('should return Building Data and Item Library providers if the Takeoff Refactor feature is enabled without country specific flags and the NA Mech Discovery flag is disabled', () => {
      const buildingDataContentProvider = TestBed.inject(BuildingDataContentProvider);
      const itemLibraryContentProvider = TestBed.inject(ItemLibraryContentProvider);
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.featureDevTopazDiscoveryNAMech$ = of(false);

      const subject = TestBed.inject(ContentProviderFactory);

      let providers;
      subject.libraryTakeoffProviders$.subscribe((configs) => (providers = configs));

      expect(providers).toEqual([buildingDataContentProvider, itemLibraryContentProvider]);
    });

    it('should return Discovery NA Mechanical provider and Item Library providers if the Takeoff Refactor feature is enabled without country specific flags and the NA Mech Discovery flag is enabled', () => {
      const discoveryNAMechanicalProvider = TestBed.inject(DiscoveryNAMechanicalContentProvider);
      const itemLibraryContentProvider = TestBed.inject(ItemLibraryContentProvider);
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.featureDevTopazDiscoveryNAMech$ = of(true);

      const subject = TestBed.inject(ContentProviderFactory);

      let providers;
      subject.libraryTakeoffProviders$.subscribe((configs) => (providers = configs));

      expect(providers).toEqual([discoveryNAMechanicalProvider, itemLibraryContentProvider]);
    });

    it('should return Discovery UK and Item Library providers', () => {
      const discoveryProvider = TestBed.inject(DiscoveryUKElectricalContentProvider);
      const itemLibraryContentProvider = TestBed.inject(ItemLibraryContentProvider);
      const licenseFacade = TestBed.inject(LicenseFacade);
      const estimateFacade = TestBed.inject(EstimatesFacade);
      estimateFacade.selectedEstimate$ = of(<any>{ industry: DiscriminatorIndustry.Electrical });
      licenseFacade.isUkLicenseFlag$ = of(true);

      const subject = TestBed.inject(ContentProviderFactory);

      let providers;
      subject.libraryTakeoffProviders$.subscribe((configs) => (providers = configs));

      expect(providers).toEqual([discoveryProvider, itemLibraryContentProvider]);
    });
  });

  describe('contentProviders$', () => {
    it('should return the discoveryUKElectrical, Item Library and assembliesUkElectrical as Providers when the license is UK, featureTopazDiscoveryUK is available and the estimate industry is Electrical', () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.isUkLicenseFlag$ = of(true);
      licenseFacade.license$ = of({ features: ['FEA-MEP-CRAFTTABLE'] } as TrimbleLicense);

      const discoveryUKElectricalContentProvider = TestBed.inject(DiscoveryUKElectricalContentProvider);
      discoveryUKElectricalContentProvider.providerKey = Catalog.TopazNaElectrical;

      const assembliesUkElectricalContentProvider = TestBed.inject(AssembliesUKElectricalContentProvider);
      assembliesUkElectricalContentProvider.providerKey = Catalog.Assemblies;

      const workbenchAssembliesElectricalContentProvider = TestBed.inject(WorkbenchAssembliesElectricalContentProvider);
      workbenchAssembliesElectricalContentProvider.providerKey = Catalog.AssemblyLibrary;

      const estimateFacade = TestBed.inject(EstimatesFacade);
      estimateFacade.selectedEstimate$ = of(<any>{ industry: DiscriminatorIndustry.Electrical });

      const subject = TestBed.inject(ContentProviderFactory);

      // Act
      let allProviders;
      subject.contentProviders$.subscribe((providers) => (allProviders = providers));

      // Assert
      expect(allProviders).toEqual([
        discoveryUKElectricalContentProvider,
        workbenchAssembliesElectricalContentProvider,
        assembliesUkElectricalContentProvider,
        mockItemLibraryContentProvider,
      ]);
    });

    it('should return the discoveryUKMechanical, Item Library and assembliesUkMechanical as Providers when the license is UK, featureTopazDiscoveryUK is available and the estimate industry is Mechanical', () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.isUkLicenseFlag$ = of(true);
      licenseFacade.license$ = of({ features: ['FEA-MEP-CRAFTTABLE'] } as TrimbleLicense);

      const discoveryUKMechanicalContentProvider = TestBed.inject(DiscoveryUKMechanicalContentProvider);
      discoveryUKMechanicalContentProvider.providerKey = Catalog.TopazComponent;

      const assembliesUkMechanicalContentProvider = TestBed.inject(AssembliesUKMechanicalContentProvider);
      assembliesUkMechanicalContentProvider.providerKey = Catalog.Assemblies;

      const workbenchAssembliesMechanicalContentProvider = TestBed.inject(WorkbenchAssembliesMechanicalContentProvider);
      workbenchAssembliesMechanicalContentProvider.providerKey = Catalog.AssemblyLibrary;

      const estimateFacade = TestBed.inject(EstimatesFacade);
      estimateFacade.selectedEstimate$ = of(<any>{ industry: DiscriminatorIndustry.Mechanical });

      const subject = TestBed.inject(ContentProviderFactory);

      // Act
      let allProviders;
      subject.contentProviders$.subscribe((providers) => (allProviders = providers));

      // Assert
      expect(allProviders).toEqual([
        discoveryUKMechanicalContentProvider,
        workbenchAssembliesMechanicalContentProvider,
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
      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.license$ = of({ features: ['FEA-MEP-CRAFTTABLE'] } as TrimbleLicense);

      const appSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      appSettingsFacade.applicationSettings$ = of(<any>{ region: Discriminator.US });

      const estimateFacade = TestBed.inject(EstimatesFacade);
      estimateFacade.selectedEstimate$ = of(<any>{ industry: DiscriminatorIndustry.Electrical });

      const discoveryNAElectricalProvider = TestBed.inject(DiscoveryNAElectricalContentProvider);
      discoveryNAElectricalProvider.providerKey = Catalog.TopazNaElectrical;

      const workbenchAssembliesElectricalContentProvider = TestBed.inject(WorkbenchAssembliesElectricalContentProvider);
      workbenchAssembliesElectricalContentProvider.providerKey = Catalog.AssemblyLibrary;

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
        workbenchAssembliesElectricalContentProvider,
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
      licenseFacade.license$ = of({ features: ['FEA-MEP-CRAFTTABLE'] } as TrimbleLicense);

      const appSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      appSettingsFacade.applicationSettings$ = of(<any>{ region: Discriminator.US });

      const estimateFacade = TestBed.inject(EstimatesFacade);
      estimateFacade.selectedEstimate$ = of(<any>{ industry: DiscriminatorIndustry.Electrical });

      const discoveryNAElectricalProvider = TestBed.inject(DiscoveryNAElectricalContentProvider);
      discoveryNAElectricalProvider.providerKey = Catalog.TopazNaElectrical;

      const workbenchAssembliesElectricalContentProvider = TestBed.inject(WorkbenchAssembliesElectricalContentProvider);
      workbenchAssembliesElectricalContentProvider.providerKey = Catalog.AssemblyLibrary;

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
        workbenchAssembliesElectricalContentProvider,
        mockItemLibraryContentProvider,
      ]);
    });

    it('should return the Building Data provider and Item Library Provider when the license is non-eu, the estimate industry is Mechanical and the NA Mech Discovery flag is disabled', () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.featureDevTopazDiscoveryNAMech$ = of(false);

      const buildingDataContentProvider = TestBed.inject(BuildingDataContentProvider);
      buildingDataContentProvider.providerKey = Catalog.BuildingData;
      const subject = TestBed.inject(ContentProviderFactory);

      // Act
      let provider;
      subject.contentProviders$.subscribe((p) => (provider = p));

      // Assert
      expect(provider).toEqual([buildingDataContentProvider, mockItemLibraryContentProvider]);
    });

    it('should return Discovery NA Mechanical provider and Item Library provider when the license is non-eu, the estimate industry is Mechanical and the NA Mech Discovery flag is enabled', () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.featureDevTopazDiscoveryNAMech$ = of(true);

      const discoveryNAMechanicalProvider = TestBed.inject(DiscoveryNAMechanicalContentProvider);
      discoveryNAMechanicalProvider.providerKey = Catalog.TopazComponent;
      const subject = TestBed.inject(ContentProviderFactory);

      let providers;
      subject.contentProviders$.subscribe((configs) => (providers = configs));

      expect(providers).toEqual([discoveryNAMechanicalProvider, mockItemLibraryContentProvider]);
    });

    it('should return Discovery NA Mechanical provider and New Item Library provider when the license is non-eu, the estimate industry is Mechanical, the NA Mech Discovery flag is enabled and New Item Library flag is enabled', () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.featureDevTopazDiscoveryNAMech$ = of(true);
      licenseFacade.featureItemLibraryNew$ = of(true);

      const discoveryNAMechanicalProvider = TestBed.inject(DiscoveryNAMechanicalContentProvider);
      discoveryNAMechanicalProvider.providerKey = Catalog.TopazComponent;
      mockItemLibraryContentProvider = TestBed.inject(ItemLibraryContentProviderNew);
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
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.isUkLicenseFlag$ = of(false);

      const appSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      appSettingsFacade.applicationSettings$ = of(<any>{ region: Discriminator.US });

      const estimateFacade = TestBed.inject(EstimatesFacade);
      estimateFacade.selectedEstimate$ = of(<any>{ industry: DiscriminatorIndustry.Electrical });

      const discoveryNAElectricalProvider = TestBed.inject(DiscoveryNAElectricalContentProvider);
      discoveryNAElectricalProvider.providerKey = Catalog.TopazNaElectrical;

      const workbenchAssembliesElectricalContentProvider = TestBed.inject(WorkbenchAssembliesElectricalContentProvider);
      workbenchAssembliesElectricalContentProvider.providerKey = Catalog.AssemblyLibrary;

      const assembliesContentProvider = TestBed.inject(AssembliesNAContentProvider);
      assembliesContentProvider.providerKey = Catalog.Assemblies;

      const subject = TestBed.inject(ContentProviderFactory);

      // Act
      let provider;
      subject.libraryContentProviders$.subscribe((p) => (provider = p));

      // Assert
      expect(provider).toEqual([discoveryNAElectricalProvider, mockItemLibraryContentProvider]);
    });

    it('should return the Building Data provider and Item Library Provider when the license is non-eu, the estimate industry is Mechanical and the NA Mech Discovery flag is disabled', () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.featureDevTopazDiscoveryNAMech$ = of(false);

      const buildingDataContentProvider = TestBed.inject(BuildingDataContentProvider);
      buildingDataContentProvider.providerKey = Catalog.BuildingData;
      const subject = TestBed.inject(ContentProviderFactory);

      // Act
      let provider;
      subject.libraryContentProviders$.subscribe((p) => (provider = p));

      // Assert
      expect(provider).toEqual([buildingDataContentProvider, mockItemLibraryContentProvider]);
    });

    it('should return Discovery NA Mechanical provider and Item Library Provider when the license is non-eu, the estimate industry is Mechanical and the NA Mech Discovery flag is enabled', () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.featureDevTopazDiscoveryNAMech$ = of(true);

      const discoveryNAMechanicalProvider = TestBed.inject(DiscoveryNAMechanicalContentProvider);
      discoveryNAMechanicalProvider.providerKey = Catalog.TopazComponent;
      const subject = TestBed.inject(ContentProviderFactory);

      let providers;
      subject.libraryContentProviders$.subscribe((configs) => (providers = configs));

      expect(providers).toEqual([discoveryNAMechanicalProvider, mockItemLibraryContentProvider]);
    });

    it('should return Building Data provider provider and New Item Library provider when the license is non-eu, the estimate industry is Mechanical, the NA Mech Discovery flag is disabled and Item Library New enabled', () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.featureItemLibraryNew$ = of(true);

      const buildingDataContentProvider = TestBed.inject(BuildingDataContentProvider);
      buildingDataContentProvider.providerKey = Catalog.BuildingData;
      mockItemLibraryContentProvider = TestBed.inject(ItemLibraryContentProviderNew);
      const subject = TestBed.inject(ContentProviderFactory);

      let providers;
      subject.libraryContentProviders$.subscribe((configs) => (providers = configs));

      expect(providers).toEqual([buildingDataContentProvider, mockItemLibraryContentProvider]);
    });
  });

  describe('favoriteItemsContentProviders$', () => {
    it('should return the discoveryUKElectrical, Item Library and assembliesUkElectrical as Providers when the license is UK, featureTopazDiscoveryUK is available and the selected Favorite industry is Electrical', () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.isUkLicenseFlag$ = of(true);
      licenseFacade.featureImproveFavorites$ = of(false);
      licenseFacade.license$ = of({ features: ['FEA-MEP-CRAFTTABLE'] } as TrimbleLicense);

      const discoveryUKElectricalContentProvider = TestBed.inject(DiscoveryUKElectricalContentProvider);
      discoveryUKElectricalContentProvider.providerKey = Catalog.TopazComponent;

      const workbenchAssembliesElectricalContentProvider = TestBed.inject(WorkbenchAssembliesElectricalContentProvider);
      workbenchAssembliesElectricalContentProvider.providerKey = Catalog.AssemblyLibrary;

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
        workbenchAssembliesElectricalContentProvider,
        assembliesUkElectricalContentProvider,
        mockItemLibraryContentProvider,
      ]);
    });

    it('should return the discoveryUKMechanical, Item Library and assembliesUkMechanical as Providers when the license is UK, featureTopazDiscoveryUK is available and the selected Favorite industry is Mechanical', () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.isUkLicenseFlag$ = of(true);
      licenseFacade.featureImproveFavorites$ = of(false);
      licenseFacade.license$ = of({ features: ['FEA-MEP-CRAFTTABLE'] } as TrimbleLicense);

      const discoveryUKMechanicalContentProvider = TestBed.inject(DiscoveryUKMechanicalContentProvider);
      discoveryUKMechanicalContentProvider.providerKey = Catalog.TopazComponent;

      const workbenchAssembliesMechanicalContentProvider = TestBed.inject(WorkbenchAssembliesMechanicalContentProvider);
      workbenchAssembliesMechanicalContentProvider.providerKey = Catalog.AssemblyLibrary;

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
        workbenchAssembliesMechanicalContentProvider,
        assembliesUkMechanicalContentProvider,
        mockItemLibraryContentProvider,
      ]);
    });

    it('should return the Discovery NA Electrical provider, Assembly Provider, Assembly library provider and Item Library Provider when the when the license is non-eu and the selected Favorite industry is Electrical', () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.featureImproveFavorites$ = of(false);
      licenseFacade.license$ = of({ features: ['FEA-MEP-CRAFTTABLE'] } as TrimbleLicense);

      const workbenchAssembliesElectricalContentProvider = TestBed.inject(WorkbenchAssembliesElectricalContentProvider);
      workbenchAssembliesElectricalContentProvider.providerKey = Catalog.AssemblyLibrary;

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
        workbenchAssembliesElectricalContentProvider,
        mockItemLibraryContentProvider,
      ]);
    });

    it(`should return the Discovery NA Electrical provider, Assembly Provider, and Item Library Provider but not the Assembly library provider
    when the license is non-eu and the selected Favorite industry is Electrical`, () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.featureImproveFavorites$ = of(false);
      licenseFacade.license$ = of({ features: ['FEA-MEP-CRAFTTABLE'] } as TrimbleLicense);

      const workbenchAssembliesElectricalContentProvider = TestBed.inject(WorkbenchAssembliesElectricalContentProvider);
      workbenchAssembliesElectricalContentProvider.providerKey = Catalog.AssemblyLibrary;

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
        workbenchAssembliesElectricalContentProvider,
        mockItemLibraryContentProvider,
      ]);
    });

    it('should return the Building Data provider and Item Library Provider when the license is non-eu, the selected Favorite industry is Mechanical and the NA Mech Discovery flag is disabled', () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.featureImproveFavorites$ = of(false);
      licenseFacade.featureDevTopazDiscoveryNAMech$ = of(false);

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

    it('should return Discovery NA Mechanical provider and Item Library Provider when the license is non-eu, the selected Favorite industry is Mechanical and the NA Mech Discovery flag is enabled', () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.featureImproveFavorites$ = of(false);
      licenseFacade.featureDevTopazDiscoveryNAMech$ = of(true);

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
        const licenseFacade = TestBed.inject(LicenseFacade);
        licenseFacade.isUkLicenseFlag$ = of(false);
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
