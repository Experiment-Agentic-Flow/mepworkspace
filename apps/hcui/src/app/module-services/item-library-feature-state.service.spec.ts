import { TestBed } from '@angular/core/testing';
import { EMPTY, of } from 'rxjs';
import { ItemLibraryFeatureStateService } from './item-library-feature-state.service';
import { MockService } from 'ng-mocks';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';

describe('ItemLibraryFeatureStateService', () => {
  beforeEach(() => {
    const licenseFacadeStub = MockService(LicenseFacade, {
      featureMigrateLegacyItems$: EMPTY,
    });

    TestBed.configureTestingModule({
      providers: [ItemLibraryFeatureStateService, { provide: LicenseFacade, useFactory: () => licenseFacadeStub }],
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
});
