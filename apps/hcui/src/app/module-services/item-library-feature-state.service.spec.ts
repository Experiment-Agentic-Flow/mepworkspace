import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { TrimbleContentExplorerSearchConfigFactory } from '../services/factories/trimble-content-explorer-search-config.factory';
import { ItemLibraryFeatureStateService } from './item-library-feature-state.service';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

describe('ItemLibraryFeatureStateService', () => {
  let trimbleContentExplorerSearchConfigFactory = MockService(TrimbleContentExplorerSearchConfigFactory);

  beforeEach(() => {
    const featureFlagsApiStub = MockService(FeatureFlagsApi, {
      featureMigrateLegacyItems$: EMPTY,
    });
    spyOnAllFunctions(trimbleContentExplorerSearchConfigFactory);

    TestBed.configureTestingModule({
      providers: [ItemLibraryFeatureStateService, { provide: FeatureFlagsApi, useFactory: () => featureFlagsApiStub }, { provide: TrimbleContentExplorerSearchConfigFactory, useValue: trimbleContentExplorerSearchConfigFactory }],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(ItemLibraryFeatureStateService);
    expect(subject).toBeTruthy();
  });

  [true, false].forEach((featureMigrateLegacyItems) => {
    it(`should ${
      featureMigrateLegacyItems ? '' : 'not'
    } enable Migrate Legacy Items if featureMigrateLegacyItems feature flag is ${featureMigrateLegacyItems}`, () => {
      const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
      featureFlagsApi.featureMigrateLegacyItems$ = of(featureMigrateLegacyItems);

      const emits = [];
      const subject = TestBed.inject(ItemLibraryFeatureStateService);
      subject.featureMigrateLegacyItems$.subscribe((featureMigrateLegacyItems) =>
        emits.push(featureMigrateLegacyItems)
      );
      expect(emits[0]).toEqual(featureMigrateLegacyItems);
    });
  });

  describe('searchProviderConfigs$', () => {
    it('should call trimbleContentExplorerSearchConfigFactory.getSearchConfigs', () => {
      const subject = TestBed.inject(ItemLibraryFeatureStateService);

      expect(trimbleContentExplorerSearchConfigFactory.getSearchConfigs).toHaveBeenCalled();
    });
  });
});
