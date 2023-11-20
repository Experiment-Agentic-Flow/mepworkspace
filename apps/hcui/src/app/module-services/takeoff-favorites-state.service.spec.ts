import { TestBed } from '@angular/core/testing';
import { TakeoffFavoritesFeatureStateService } from './takeoff-favorites-state.service';
import { FavoritesContentProvider } from '@hcworkspace/hcui/content-providers/feature';
import { MockService } from 'ng-mocks';
import { FavoriteListsSearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/favorite-lists/feature';
import { EMPTY, of } from 'rxjs';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { FavoriteListsProvider } from '@hcworkspace/shared/estimating/content-provider/favorite-lists/model';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';

describe('TakeoffFavoritesStateService', () => {
  beforeEach(() => {
    const favoritesProvider = MockService(FavoritesContentProvider);
    const favoriteListsSearchConfigFactory = MockService(FavoriteListsSearchConfigFactory, {
      getSearchConfig: () => EMPTY,
    });
    const licenseFacade = MockService(LicenseFacade, { featureDevFavouritesNewUX$: EMPTY });
    const hcuiEstimatesFacade = MockService(HcuiEstimatesFacade, { selectedEstimate$: EMPTY });

    TestBed.configureTestingModule({
      providers: [
        TakeoffFavoritesFeatureStateService,
        { provide: FavoritesContentProvider, useFactory: () => favoritesProvider },
        { provide: FavoriteListsSearchConfigFactory, useFactory: () => favoriteListsSearchConfigFactory },
        { provide: LicenseFacade, useFactory: () => licenseFacade },
        { provide: HcuiEstimatesFacade, useFactory: () => hcuiEstimatesFacade },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(TakeoffFavoritesFeatureStateService);
    expect(subject).toBeTruthy();
  });

  it('should provide favorite search configuration', () => {
    const licenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureDevFavouritesNewUX$ = of(false);
    const hcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
    hcuiEstimatesFacade.selectedEstimate$ = of({} as Estimate);
    const expectedConfig = { providerKey: 'favorites' } as any;
    const providerFactory = TestBed.inject(FavoritesContentProvider);
    providerFactory.contentSearchConfig = expectedConfig;

    let configs = [];
    const subject = TestBed.inject(TakeoffFavoritesFeatureStateService);
    subject.searchProviderConfigs$.subscribe((searchConfigs) => (configs = searchConfigs));
    expect(configs[0]).toEqual(expectedConfig);
  });

  [
    { industry: DiscriminatorIndustry.Electrical, provider: FavoriteListsProvider.Electrical },
    { industry: DiscriminatorIndustry.Mechanical, provider: FavoriteListsProvider.Mechanical },
    { industry: DiscriminatorIndustry.HVAC, provider: FavoriteListsProvider.HVAC },
  ].forEach(({ industry, provider }) => {
    it(`should provide new favorite search configuration for ${industry} estimate`, () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.featureDevFavouritesNewUX$ = of(true);
      const hcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      hcuiEstimatesFacade.selectedEstimate$ = of({ industry } as Estimate);
      const expectedConfig = { providerKey: 'favorites' } as any;
      const searchConfigFactory = TestBed.inject(FavoriteListsSearchConfigFactory);
      spyOn(searchConfigFactory, 'getSearchConfig').withArgs(provider).and.returnValue(of(expectedConfig));

      let configs = [];
      const subject = TestBed.inject(TakeoffFavoritesFeatureStateService);
      subject.searchProviderConfigs$.subscribe((searchConfigs) => (configs = searchConfigs));
      expect(configs[0]).toEqual(expectedConfig);
    });
  });

  [true, false].forEach((isFavoritesNewUXEnabled) => {
    it(`should ${isFavoritesNewUXEnabled ? '': 'not'} enable new UX favorites if featureDevFavouritesNewUX feature flag is ${isFavoritesNewUXEnabled}`, () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.featureDevFavouritesNewUX$ = of(isFavoritesNewUXEnabled);

      const emits = [];
      const subject = TestBed.inject(TakeoffFavoritesFeatureStateService);
      subject.isFavoritesNewUXEnabled$.subscribe((isFavoritesNewUXEnabled) => (emits.push(isFavoritesNewUXEnabled)));
      expect(emits[0]).toEqual(isFavoritesNewUXEnabled);
    });
  });
});
