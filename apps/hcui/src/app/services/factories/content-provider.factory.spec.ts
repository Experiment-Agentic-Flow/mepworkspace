import { TestBed } from '@angular/core/testing';
import { Catalog, Discriminator, DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import {
  AssembliesContentProvider,
  AssembliesNAContentProvider,
  AssembliesUKElectricalContentProvider,
  AssembliesUKMechanicalContentProvider,
  DiscoveryHvacRectangularProvider,
  DiscoveryHvacRoundProvider,
  DiscoveryNAElectricalContentProvider,
  DiscoveryNAMechanicalContentProvider,
  DiscoveryUKElectricalContentProvider,
  DiscoveryUKMechanicalContentProvider,
  RecommendedItemsContentProvider,
  TrimbleLibraryAssembliesContentProvider,
  TrimbleLibraryContentProvider,
  TrimbleLibraryWorkbenchAssembliesContentProvider,
  WorkbenchAssembliesContentProvider,
} from '@hcworkspace/hcui/content-providers/feature';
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
    const recommendedItemsContentProvider = {};

    trimbleLibraryContentProvider = MockService(TrimbleLibraryContentProvider);
    trimbleLibraryAssembliesContentProvider = MockService(TrimbleLibraryAssembliesContentProvider);
    trimbleLibraryWorkbenchAssembliesContentProvider = MockService(TrimbleLibraryWorkbenchAssembliesContentProvider);

    TestBed.configureTestingModule({
      providers: [
        ContentProviderFactory,
        { provide: EstimatesFacade, useFactory: () => estimateFacade },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
        { provide: ItemLibraryContentProvider, useFactory: () => itemLibraryContentProvider },
        { provide: RecommendedItemsContentProvider, useFactory: () => recommendedItemsContentProvider },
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

  describe('assembliesContentProviders$', () => {
    [Discriminator.US, Discriminator.CA, Discriminator.UK].forEach((region) => {
      it(`should return single assemblies provider for any region: TrimbleLibraryAssembliesContentProvider type`, () => {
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
      it(`should return single workbench assemblies provider for supported region: TrimbleLibraryWorkbenchAssembliesContentProvider type`, () => {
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
    it('should return TrimbleLibraryContentProvider and Item Library Provider', (done) => {
      const estimateFacade = TestBed.inject(EstimatesFacade);
      estimateFacade.selectedEstimate$ = of({ industry: DiscriminatorIndustry.Electrical } as Estimate);

      const subject = TestBed.inject(ContentProviderFactory);

      subject.libraryTakeoffProviders$.subscribe((configs) => {
        expect(configs).toEqual([trimbleLibraryContentProvider, mockItemLibraryContentProvider]);
        done();
      });
    });
  });

  describe('contentProviders$', () => {
    it('should return the trimbleLibraryContentProvider and  itemLibraryProvider as Providers', () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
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
  });

  describe('libraryContentProviders$', () => {
    it('should return TrimbleLibraryContentProvider and ItemLibraryProvider', (done) => {
      const estimateFacade = TestBed.inject(EstimatesFacade);
      estimateFacade.selectedEstimate$ = of({ industry: DiscriminatorIndustry.Electrical } as Estimate);

      const subject = TestBed.inject(ContentProviderFactory);

      subject.libraryContentProviders$.subscribe((configs) => {
        expect(configs).toEqual([trimbleLibraryContentProvider, mockItemLibraryContentProvider]);
        done();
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
