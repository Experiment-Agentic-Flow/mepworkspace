import { TestBed } from '@angular/core/testing';
import { TakeoffFavoritesFeatureStateService } from './takeoff-favorites-state.service';
import { MockService } from 'ng-mocks';
import { FavoriteListsSearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/favorite-lists/feature';
import { EMPTY, of } from 'rxjs';
import { Region } from '@hcworkspace/data-models/estimate-models';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';

describe('TakeoffFavoritesStateService', () => {
  beforeEach(() => {
    const favoriteListsSearchConfigFactory = MockService(FavoriteListsSearchConfigFactory, {
      getSearchConfig: () => EMPTY,
    });
    const hcuiEstimatesFacade = MockService(HcuiEstimatesFacade, { selectedEstimateRegion$: EMPTY });

    TestBed.configureTestingModule({
      providers: [
        TakeoffFavoritesFeatureStateService,
        { provide: FavoriteListsSearchConfigFactory, useFactory: () => favoriteListsSearchConfigFactory },
        { provide: HcuiEstimatesFacade, useFactory: () => hcuiEstimatesFacade },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(TakeoffFavoritesFeatureStateService);
    expect(subject).toBeTruthy();
  });

  it(`should provide favorite search configuration for estimate`, () => {
    const hcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
    hcuiEstimatesFacade.selectedEstimateRegion$ = of('NA' as Region);
    const expectedConfig = { providerKey: 'favorites' } as any;
    const searchConfigFactory = TestBed.inject(FavoriteListsSearchConfigFactory);
    jest.spyOn(searchConfigFactory, 'getSearchConfig')
      .mockReturnValue(of(expectedConfig));

    let configs = [];
    const subject = TestBed.inject(TakeoffFavoritesFeatureStateService);
    subject.searchProviderConfigs$.subscribe((searchConfigs) => (configs = searchConfigs));
    expect(configs[0]).toEqual(expectedConfig);
  });
});
