import { TestBed } from '@angular/core/testing';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { hot } from 'jasmine-marbles/es6';
import { of } from 'rxjs';
import { SharedEstimatesDataAccessStateService } from './shared-estimates-data-access-state.service';

describe('SharedEstimatesDataAccessStateService', () => {
  const licenseFacadeStub = <any>{
    featureFlagData$: of(),
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        SharedEstimatesDataAccessStateService,
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(SharedEstimatesDataAccessStateService);
    expect(subject).toBeTruthy();
  });

  describe('featureBetaTesting$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacadeStub = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacadeStub.featureFlagData$ = hot('a', { a: { LC_BetaTesting: value } });
        const subject = TestBed.inject(SharedEstimatesDataAccessStateService);
        expect(subject.featureBetaTesting$).toBeObservable(hot('a', { a: value }));
      })
    );
  });
});
