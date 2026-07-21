import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { Currency } from '@hcworkspace/shared/legacy/utils-common';
import { Catalog, Region } from '@hcworkspace/data-models/estimate-models';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { FavoriteListsSearchConfigFactoryService } from './favorite-lists-search-config-factory.service';
import { FavoriteListsApi } from '@hcworkspace/shared/estimating/content-provider/favorite-lists/api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';

describe('FavoriteListsSearchConfigFactoryService ', () => {
  beforeEach(() => {
    const estimateApi = {
      selectedEstimateId$: of('123456'),
      selectedEstimate$: EMPTY,
      currency$: of(Currency.USD),
    };

    const favoriteListsApi = MockService(FavoriteListsApi, {
      getSearchConfig: () => EMPTY,
    });

    TestBed.configureTestingModule({
      providers: [
        FavoriteListsSearchConfigFactoryService,
        { provide: EstimatesApi, useFactory: () => estimateApi },
        { provide: FavoriteListsApi, useFactory: () => favoriteListsApi },
      ],
    });
  });

  describe('favoritesSearchProviderConfigs$', () => {
    it('should map to favorites search configs for assembly favourites', () => {
      const estimatesFacade = TestBed.inject(EstimatesApi);
      estimatesFacade.selectedEstimate$ = of(<any>{
        region: 'NA' as Region,
      });
      const favoriteListsSearchConfigFactory = TestBed.inject(FavoriteListsApi);
      jest.spyOn(favoriteListsSearchConfigFactory, 'getSearchConfig').mockImplementation((region: Region, catalogs) => {
        if (
          region === ('NA' as Region) &&
          catalogs.every((value) => value !== Catalog.Assemblies && value !== Catalog.AssemblyLibrary)
        ) {
          return of({
            providerKey: 'Favorites',
          } as ContentSearchProviderConfig);
        }
        return of(null);
      });

      const subject = TestBed.inject(FavoriteListsSearchConfigFactoryService);
      const emits = [];
      subject.favoritesSearchProviderConfigs$.subscribe((x) => emits.push(x));

      expect(emits[0]).toEqual([{ providerKey: 'Favorites' }]);
    });
  });
});
