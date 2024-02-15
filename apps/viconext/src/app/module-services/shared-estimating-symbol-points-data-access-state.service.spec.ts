import { TestBed } from '@angular/core/testing';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { EMPTY } from 'rxjs';
import { SharedEstimatingSymbolPointsDataAccessStateService } from './shared-estimating-symbol-points-data-access-state.service';

describe('SharedEstimatingSymbolPointsDataAccessStateService', () => {
  let licenseFacade: LicenseFacade;

  beforeEach(() => {
    licenseFacade = MockService(LicenseFacade, {
      featureFlagData$: EMPTY,
    });

    TestBed.configureTestingModule({
      providers: [{ provide: LicenseFacade, useValue: licenseFacade }],
    });
  });

  it('should be created', () => {
    const service = TestBed.inject(SharedEstimatingSymbolPointsDataAccessStateService);
    expect(service).toBeTruthy();
  });

  describe('enableCustomSymbolPointsFeature$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacade = TestBed.inject(LicenseFacade);
        licenseFacade.featureFlagData$ = hot('a', { a: { TruEst_LC_CustomSymbolPoints: value } });

        const subject = TestBed.inject(SharedEstimatingSymbolPointsDataAccessStateService);
        expect(subject.enableCustomSymbolPointsFeature$).toBeObservable(hot('a', { a: value }));
      })
    );
  });
});
