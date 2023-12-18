import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { TakeoffAssembliesFeatureStateService } from './assembly-takeoff-feature-state.service';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { EMPTY, of } from 'rxjs';
import { Currency } from '@hcworkspace/shared/legacy/utils-common';
import { AssembliesTakeoffSearchConfigFactory } from '../services/factories/assemblies-takeoff-search-config.factory';
import { LibraryTakeoffSearchConfigFactory } from '../services/factories/library-takeoff-search-config.factory';
import { ContentProviderFactory } from '../services/factories/content-provider.factory';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { FavoriteListsSearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/favorite-lists/feature';
import { Catalog, DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { hot } from 'jasmine-marbles';

describe('AssembliesDataAccessStateService', () => {
  let estimateFacade = MockService(HcuiEstimatesFacade);
  let licenseFacade = MockService(LicenseFacade);
  let assembliesTakeoffSearchConfigFactory = MockService(AssembliesTakeoffSearchConfigFactory);
  let libraryTakeoffSearchConfigFactory = MockService(LibraryTakeoffSearchConfigFactory);
  let contentProviderFactory = MockService(ContentProviderFactory);
  let wbsFacade = MockService(WbsFacade);

  beforeEach(() => {
    licenseFacade.featureFlagData$ = EMPTY;
    estimateFacade.currency$ = of(Currency.CHF);
    (estimateFacade.selectedEstimateId$ = of('123456')), spyOnAllFunctions(assembliesTakeoffSearchConfigFactory);
    spyOnAllFunctions(libraryTakeoffSearchConfigFactory);

    contentProviderFactory.takeoffAssemblyFavoritesContentProviders$ = of(<any>[
      { contentSearchConfig: { provideName: 'library' } },
      { contentSearchConfig: { provideName: 'topaz' } },
    ]);

    wbsFacade.customerWbsNodes$ = of(<any>[
      {
        id: '12',
        nodeName: 'node12_test',
        treeId: 'tr12',
        treeName: 'WorkBreakdown2',
      },
      {
        id: '11',
        nodeName: 'office area test',
        treeId: 'wbs_1',
        treeName: 'Workbreakdown1',
      },
    ]);

    TestBed.configureTestingModule({
      providers: [
        TakeoffAssembliesFeatureStateService,
        { provide: HcuiEstimatesFacade, useValue: estimateFacade },
        { provide: LicenseFacade, useValue: licenseFacade },
        { provide: AssembliesTakeoffSearchConfigFactory, useValue: assembliesTakeoffSearchConfigFactory },
        { provide: LibraryTakeoffSearchConfigFactory, useValue: libraryTakeoffSearchConfigFactory },
        { provide: ContentProviderFactory, useValue: contentProviderFactory },
        { provide: WbsFacade, useValue: wbsFacade },
        { provide: FavoriteListsSearchConfigFactory, useFactory: () => MockService(FavoriteListsSearchConfigFactory) },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(TakeoffAssembliesFeatureStateService);
    expect(subject).toBeTruthy();
  });

  describe('currency$', () => {
    it('should call currency of estimateFacade', () => {
      const subject = TestBed.inject(TakeoffAssembliesFeatureStateService);
      const emits = [];

      subject.currency$.subscribe((x) => emits.push(x));

      expect(emits[0]).toEqual(Currency.CHF);
    });
  });

  describe('selectedEstimateId$', () => {
    it('should call selectedEstimateId of estimateFacade', () => {
      const subject = TestBed.inject(TakeoffAssembliesFeatureStateService);
      const emits = [];

      subject.selectedEstimateId$.subscribe((x) => emits.push(x));

      expect(emits[0]).toEqual('123456');
    });
  });

  describe('searchProviderConfigs$', () => {
    it('should call assembliesTakeoffSearchConfigFactory.getSearchConfigs', () => {
      const subject = TestBed.inject(TakeoffAssembliesFeatureStateService);

      expect(assembliesTakeoffSearchConfigFactory.getSearchConfigs).toHaveBeenCalled();
    });
  });

  describe('librarySearchProviderConfigs$', () => {
    it('should call libraryTakeoffSearchConfigFactory.getSearchConfigs', () => {
      const subject = TestBed.inject(TakeoffAssembliesFeatureStateService);
     
      expect(libraryTakeoffSearchConfigFactory.getSearchConfigs).toHaveBeenCalled();
    });
  });

  describe('favoritesSearchProviderConfigs$', () => {
    it('should map the old search configs for assembly favourites', () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.featureDevFavouritesNewUX$ = of(false);
      const estimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      estimatesFacade.selectedEstimate$ = of(<any>{
        industry: 'Electrical',
      });
      const contentProviderFactory = TestBed.inject(ContentProviderFactory);
      contentProviderFactory.takeoffAssemblyFavoritesContentProviders$ = of([
        {
          contentSearchConfig: { providerKey: 'Favorites' },
        } as any,
      ]);
      const subject = TestBed.inject(TakeoffAssembliesFeatureStateService);
      const emits = [];
      subject.favoritesSearchProviderConfigs$.subscribe((x) => emits.push(x));

      expect(emits[0]).toEqual([{ providerKey: 'Favorites' }]);
    });

    it('should map to new UX favorites search configs for assembly favourites', () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.featureDevFavouritesNewUX$ = of(true);
      const estimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      estimatesFacade.selectedEstimate$ = of(<any>{
        industry: DiscriminatorIndustry.Electrical,
      });
      const favoriteListsSearchConfigFactory = TestBed.inject(FavoriteListsSearchConfigFactory);
      spyOn(favoriteListsSearchConfigFactory, 'getSearchConfig')
        .withArgs(
          DiscriminatorIndustry.Electrical,
          Object.values(Catalog).filter((value) => value !== Catalog.Assemblies && value !== Catalog.AssemblyLibrary)
        )
        .and.returnValue(
          of({
            providerKey: 'Favorites' ,
          } as ContentSearchProviderConfig)
        );
      const subject = TestBed.inject(TakeoffAssembliesFeatureStateService);
      const emits = [];
      subject.favoritesSearchProviderConfigs$.subscribe((x) => emits.push(x));

      expect(emits[0]).toEqual([{ providerKey: 'Favorites' }]);
    });
  });

  describe('recommendedProductsEnabled$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacadeStub = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacadeStub.featureFlagData$ = hot('a', { a: { TruEst_DEV_RecommendedProducts: value } });
        const subject = TestBed.inject(TakeoffAssembliesFeatureStateService);
        expect(subject.recommendedProductsEnabled$).toBeObservable(hot('a', { a: value }));
      })
    );
  });


  describe('customerWbsNodes$', () => {
    it('should call customerWbsNodes of estimateFacade', () => {
      const subject = TestBed.inject(TakeoffAssembliesFeatureStateService);
      const emits = [];

      subject.customerWbsNodes$.subscribe((x) => emits.push(x));

      expect(emits[0]).toEqual(<any>[
        {
          id: '12',
          nodeName: 'node12_test',
          treeId: 'tr12',
          treeName: 'WorkBreakdown2',
        },
        {
          id: '11',
          nodeName: 'office area test',
          treeId: 'wbs_1',
          treeName: 'Workbreakdown1',
        },
      ]);
    });
  });
});
