import { TestBed } from '@angular/core/testing';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { AnnotationsService } from '@hcworkspace/shared/estimating/annotations/data-access';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { EMPTY } from 'rxjs';
import { SharedEstimatingDrawingsDataAccessStateService } from './shared-estimating-drawings-data-access-state.service';

describe('SharedEstimatingDrawingsDataAccessStateService', () => {
  let annotationsService: AnnotationsService;
  let estimatesFacade: EstimatesFacade;
  let licenseFacade: LicenseFacade;
  let mepAuthenticateFacade: MepAuthenticateFacade;

  beforeEach(() => {
    annotationsService = MockService(AnnotationsService);
    spyOnAllFunctions(annotationsService);

    estimatesFacade = MockService(EstimatesFacade, {
      selectedEstimateId$: EMPTY,
    });
    spyOnAllFunctions(estimatesFacade);

    licenseFacade = MockService(LicenseFacade, {
      featureFlagData$: EMPTY,
    });
    spyOnAllFunctions(licenseFacade);

    mepAuthenticateFacade = MockService(MepAuthenticateFacade, {
      userId$: EMPTY,
      sessionToken$: EMPTY,
      validAuthentication$: EMPTY,
    });

    TestBed.configureTestingModule({
      providers: [
        { provide: AnnotationsService, useValue: annotationsService },
        { provide: EstimatesFacade, useValue: estimatesFacade },
        { provide: LicenseFacade, useValue: licenseFacade },
        { provide: MepAuthenticateFacade, useValue: mepAuthenticateFacade },
      ],
    });
  });

  it('should be created', () => {
    const service = TestBed.inject(SharedEstimatingDrawingsDataAccessStateService);
    expect(service).toBeTruthy();
  });

  describe('enableAutomateTakeoff$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacade = TestBed.inject(LicenseFacade);
        licenseFacade.featureFlagData$ = hot('a', { a: { TruEst_LC_2DCanvas_AutomateTakeoff: value } });
        const subject = TestBed.inject(SharedEstimatingDrawingsDataAccessStateService);
        expect(subject.enableAutomateTakeoff$).toBeObservable(hot('a', { a: value }));
      })
    );
  });
});
