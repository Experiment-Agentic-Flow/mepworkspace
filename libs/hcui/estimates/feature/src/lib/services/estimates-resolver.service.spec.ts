import { TestBed } from '@angular/core/testing';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { EstimateActions } from '@hcworkspace/shared/estimating/estimates/data-access';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockService } from 'ng-mocks';
import { EMPTY, Observable, of } from 'rxjs';
import { EstimatesResolverService } from './estimates-resolver.service';
import { hot } from 'jasmine-marbles';
import { StateService } from '../application-services/state.service';

describe('EstimatesResolverService', () => {
  let subject: EstimatesResolverService;
  let actions$: Observable<any> = <any>{};

  const stateServiceStub = {
    // isUkLicense$: EMPTY,
    // isCHLicense$: EMPTY,
    // companySettings$: of(<any>{ region: 'US', industry: 'Mechanical' }),
    featureFlagData$: of({ TruEst_DEV_DuplicateEstimate: true }),
    // estimateWbsReferenceTrees$: EMPTY,
    // featureMCAALabor$: EMPTY,
    // mcaaAuthDetails$: of({}),
    // applicationId$: of(),
    // resetUsedWorkBreakdowns() {},
    // get allUserProjects$() {
    //   return of(allUserProjects);
    // },
    //setProjectId(id: string) {},
  };

  beforeEach(() => {
    const estimatesFacade = MockService(HcuiEstimatesFacade);
    spyOnAllFunctions(estimatesFacade)

    TestBed.configureTestingModule({
      providers: [
        EstimatesResolverService,
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: HcuiEstimatesFacade, useFactory: () => estimatesFacade },
        provideMockActions(() => actions$),
      ],
    });

    subject = TestBed.inject(EstimatesResolverService);
  });

  it('should call loadEstimatesInfo on the estimate facade when feature flag is true', () => {
    const estimateFacade = TestBed.inject(HcuiEstimatesFacade);
    subject.resolve();
    stateServiceStub.featureFlagData$ = of({ TruEst_DEV_DuplicateEstimate: true });

    expect(estimateFacade.loadEstimatesInfo).toHaveBeenCalled();
  });

  it('should emit success if load estimates info successful', () => {
    const estimatesFacade = TestBed.inject(HcuiEstimatesFacade);

    actions$ = hot('-a', { a: EstimateActions.loadEstimatesInfoSuccess({ estimates: [] })});

    const expected$ = hot('-(b|)', { b: true });

    expect(subject.resolve()).toBeObservable(expected$);
    expect(estimatesFacade.loadEstimatesInfo).toHaveBeenCalled();
  });

  it('should emit an error if there is an error loading all estimates', () => {
    const estimatesFacade = TestBed.inject(HcuiEstimatesFacade);

    const loadEstimatesInfoError = EstimateActions.loadEstimatesInfoFailure({ error: Error('error') });
    actions$ = hot('a', { a: loadEstimatesInfoError });

    const expected$ = hot('#', null, loadEstimatesInfoError);

    expect(subject.resolve()).toBeObservable(expected$);
    expect(estimatesFacade.loadEstimatesInfo).toHaveBeenCalled();
  });
});
