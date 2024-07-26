import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { TakeoffAssembliesFeatureStateService } from './assembly-takeoff-feature-state.service';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { EMPTY, of } from 'rxjs';
import { Currency } from '@hcworkspace/shared/legacy/utils-common';
import { AssembliesTakeoffSearchConfigFactory } from '../services/factories/assemblies-takeoff-search-config.factory';
import { LibraryTakeoffSearchConfigFactory } from '../services/factories/library-takeoff-search-config.factory';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { FavoriteListsSearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/favorite-lists/feature';
import { Catalog, Region } from '@hcworkspace/data-models/estimate-models';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

describe('TakeoffAssembliesFeatureStateService', () => {
  beforeEach(() => {
    const estimateFacade = MockService(HcuiEstimatesFacade, {
      selectedEstimateId$: of('123456'),
      selectedEstimate$: EMPTY,
      currency$: of(Currency.USD),
    });
    const featureFlagsApi = MockService(FeatureFlagsApi, {
      featureFlagData$: EMPTY,
    });
    const assembliesTakeoffSearchConfigFactory = MockService(AssembliesTakeoffSearchConfigFactory);
    const libraryTakeoffSearchConfigFactory = MockService(LibraryTakeoffSearchConfigFactory);
    const wbsFacade = MockService(WbsFacade, {
      wbsNodes$: of(<any>[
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
      ]),
    });

    TestBed.configureTestingModule({
      providers: [
        TakeoffAssembliesFeatureStateService,
        { provide: HcuiEstimatesFacade, useFactory: () => estimateFacade },
        { provide: FeatureFlagsApi, useFactory: () => featureFlagsApi },
        { provide: AssembliesTakeoffSearchConfigFactory, useFactory: () => assembliesTakeoffSearchConfigFactory },
        { provide: LibraryTakeoffSearchConfigFactory, useFactory: () => libraryTakeoffSearchConfigFactory },
        { provide: WbsFacade, useFactory: () => wbsFacade },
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

      expect(emits[0]).toEqual(Currency.USD);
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
      const assembliesTakeoffSearchConfigFactory = TestBed.inject(AssembliesTakeoffSearchConfigFactory);
      spyOn(assembliesTakeoffSearchConfigFactory, 'getSearchConfigs');
      const subject = TestBed.inject(TakeoffAssembliesFeatureStateService);

      expect(assembliesTakeoffSearchConfigFactory.getSearchConfigs).toHaveBeenCalled();
    });
  });

  describe('librarySearchProviderConfigs$', () => {
    it('should call libraryTakeoffSearchConfigFactory.getSearchConfigs', () => {
      const libraryTakeoffSearchConfigFactory = TestBed.inject(LibraryTakeoffSearchConfigFactory);
      spyOn(libraryTakeoffSearchConfigFactory, 'getSearchConfigs');
      const subject = TestBed.inject(TakeoffAssembliesFeatureStateService);

      expect(libraryTakeoffSearchConfigFactory.getSearchConfigs).toHaveBeenCalled();
    });
  });

  describe('favoritesSearchProviderConfigs$', () => {
    it('should map to favorites search configs for assembly favourites', () => {
      const estimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      estimatesFacade.selectedEstimate$ = of(<any>{
        region: 'NA' as Region,
      });
      const favoriteListsSearchConfigFactory = TestBed.inject(FavoriteListsSearchConfigFactory);
      spyOn(favoriteListsSearchConfigFactory, 'getSearchConfig')
        .withArgs(
          'NA' as Region,
          Object.values(Catalog).filter((value) => value !== Catalog.Assemblies && value !== Catalog.AssemblyLibrary)
        )
        .and.returnValue(
          of({
            providerKey: 'Favorites',
          } as ContentSearchProviderConfig)
        );
      const subject = TestBed.inject(TakeoffAssembliesFeatureStateService);
      const emits = [];
      subject.favoritesSearchProviderConfigs$.subscribe((x) => emits.push(x));

      expect(emits[0]).toEqual([{ providerKey: 'Favorites' }]);
    });
  });

  describe('favoritesSearchProviderConfigs$', () => {
    it('should return featureAssemblyItemsEnhancements$ from FeatureFlagsApi', () => {
      const featureFlagsApi: FeatureFlagsApi = TestBed.inject(FeatureFlagsApi);
      featureFlagsApi.featureAssemblyItemsEnhancements$ = of(true);

      const subject: TakeoffAssembliesFeatureStateService = TestBed.inject(TakeoffAssembliesFeatureStateService);

      const emit = [];
      subject.featureAssemblyItemsEnhancements$.subscribe((result) => emit.push(result));

      expect(emit[0]).toEqual(true);
    });
  });
});
