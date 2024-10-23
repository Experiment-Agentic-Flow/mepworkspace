import { TestBed } from '@angular/core/testing';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { AnnotationsService } from '@hcworkspace/shared/estimating/annotations/data-access';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { hot } from 'jest-marbles';
import { MockService } from 'ng-mocks';
import { EMPTY } from 'rxjs';
import { SharedEstimatingDrawingsDataAccessStateService } from './shared-estimating-drawings-data-access-state.service';

describe('SharedEstimatingDrawingsDataAccessStateService', () => {
  let annotationsService: AnnotationsService;
  let estimatesFacade: EstimatesFacade;
  let featureFlagsApi: FeatureFlagsApi;
  let mepAuthenticateFacade: MepAuthenticateFacade;

  beforeEach(() => {
    annotationsService = MockService(AnnotationsService);
    spyOnAllFunctions(annotationsService);

    estimatesFacade = MockService(EstimatesFacade, {
      selectedEstimateId$: EMPTY,
    });
    spyOnAllFunctions(estimatesFacade);

    featureFlagsApi = MockService(FeatureFlagsApi, {
      featureFlagData$: EMPTY,
    });
    spyOnAllFunctions(featureFlagsApi);

    mepAuthenticateFacade = MockService(MepAuthenticateFacade, {
      userId$: EMPTY,
      sessionToken$: EMPTY,
      validAuthentication$: EMPTY,
    });

    TestBed.configureTestingModule({
      providers: [
        { provide: AnnotationsService, useValue: annotationsService },
        { provide: EstimatesFacade, useValue: estimatesFacade },
        { provide: FeatureFlagsApi, useValue: featureFlagsApi },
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
        const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
        featureFlagsApi.featureFlagData$ = hot('a', { a: { TruEst_LC_2DCanvas_AutomateTakeoff: value } });
        const subject = TestBed.inject(SharedEstimatingDrawingsDataAccessStateService);
        expect(subject.enableAutomateTakeoff$).toBeObservable(hot('a', { a: value }));
      })
    );
  });
});
