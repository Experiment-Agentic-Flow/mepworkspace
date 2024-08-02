import { TestBed } from '@angular/core/testing';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { TrimbleContentExplorerSearchConfigFactory } from '../services/factories/trimble-content-explorer-search-config.factory';
import { ItemLibraryFeatureStateService } from './item-library-feature-state.service';

describe('ItemLibraryFeatureStateService', () => {
  let trimbleContentExplorerSearchConfigFactory = MockService(TrimbleContentExplorerSearchConfigFactory);

  beforeEach(() => {
    const licenseFacadeStub = MockService(LicenseFacade, {
      featureMigrateLegacyItems$: EMPTY,
    });
    spyOnAllFunctions(trimbleContentExplorerSearchConfigFactory);

    TestBed.configureTestingModule({
      providers: [ItemLibraryFeatureStateService, { provide: LicenseFacade, useFactory: () => licenseFacadeStub }, { provide: TrimbleContentExplorerSearchConfigFactory, useValue: trimbleContentExplorerSearchConfigFactory }],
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
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.featureMigrateLegacyItems$ = of(featureMigrateLegacyItems);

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
