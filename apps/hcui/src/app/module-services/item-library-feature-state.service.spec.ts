import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { TrimbleContentExplorerSearchConfigFactory } from '../services/factories/trimble-content-explorer-search-config.factory';
import { ItemLibraryFeatureStateService } from './item-library-feature-state.service';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

describe('ItemLibraryFeatureStateService', () => {
  let trimbleContentExplorerSearchConfigFactory = MockService(TrimbleContentExplorerSearchConfigFactory);

  beforeEach(() => {
    const featureFlagsApi = MockService(FeatureFlagsApi, {
      isUkLicenseFlag$: of(true),
    });

    TestBed.configureTestingModule({
      providers: [ItemLibraryFeatureStateService, { provide: FeatureFlagsApi, useFactory: () => featureFlagsApi }, { provide: TrimbleContentExplorerSearchConfigFactory,  useFactory: () => trimbleContentExplorerSearchConfigFactory }],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(ItemLibraryFeatureStateService);
    expect(subject).toBeTruthy();
  });

  describe('searchProviderConfigs$', () => {
    it('should call trimbleContentExplorerSearchConfigFactory.getSearchConfigs', () => {
      const trimbleContentExplorerSearchConfigFactory = TestBed.inject(TrimbleContentExplorerSearchConfigFactory);
      jest.spyOn(trimbleContentExplorerSearchConfigFactory, 'getSearchConfigs');
      const subject = TestBed.inject(ItemLibraryFeatureStateService);
      expect(trimbleContentExplorerSearchConfigFactory.getSearchConfigs).toHaveBeenCalled();
    });
  });
});
