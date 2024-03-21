import { TestBed } from '@angular/core/testing';
import { EstimateActions, HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockService } from 'ng-mocks';
import { EMPTY, Observable, of } from 'rxjs';
import { EstimatesResolverService } from './estimates-resolver.service';
import { hot } from 'jasmine-marbles';
import { StateService } from '../application-services/state.service';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';

describe('EstimatesResolverService', () => {
  let subject: EstimatesResolverService;
  let actions$: Observable<any> = <any>{};
  let estimatesFacade: HcuiEstimatesFacade;

  const stateServiceStub = {
    isUkLicense$: EMPTY,
    isCHLicense$: EMPTY,
    companySettings$: of(<any>{ region: 'US', industry: 'Mechanical' }),
    featureFlagData$: of({ TruEst_DEV_DuplicateEstimate: true }),
    estimateWbsReferenceTrees$: EMPTY,
    featureMCAALabor$: EMPTY,
    mcaaAuthDetails$: of({}),
    applicationId$: of(),
    userId$: of('test'),
    allUserProjects$: of([]),
    isProjectsLoaded$: of(true),
    loadCustomerProjects: () => {},
  };

  beforeEach(() => {
    estimatesFacade = MockService(HcuiEstimatesFacade);
    spyOnAllFunctions(estimatesFacade);
    estimatesFacade.selectedEstimateId$ = of('test');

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

  it('should be created', () => {
    expect(subject).toBeTruthy();
  });

  it('should emit an error if there is an error when load customer estimates', () => {
    stateServiceStub.isProjectsLoaded$ = of(false);
    stateServiceStub.allUserProjects$ = of([]);

    const checkEstimatesError = EstimateActions.loadCustomerEstimatesFailed({ errorMessage: 'error' });
    actions$ = hot('a', { a: checkEstimatesError });

    const expected$ = hot('#', null, checkEstimatesError);

    expect(subject.resolve()).toBeObservable(expected$);
  });

  it('should emit success when customer estimates are loaded successful ', () => {
    actions$ = hot('-a', { a: EstimateActions.loadCustomerEstimatesSuccess({ allEstimates: [] }) });
    const expected$ = hot('-(b|)', { b: true });
    stateServiceStub.featureFlagData$ = of({ TruEst_DEV_DuplicateEstimate: true } as FeatureToggleData);
    stateServiceStub.isProjectsLoaded$ = of(true);
    stateServiceStub.allUserProjects$ = of([]);
    const estimateSubject = TestBed.inject(EstimatesResolverService);

    expect(estimateSubject.resolve()).toBeObservable(expected$);
    expect(estimatesFacade.loadCustomerEstimates).toHaveBeenCalled();
  });

  it('should call loadCustomerEstimates from the estimate facade when user projects are loaded', () => {
    const userProjects = [
      {
        id: 'test1',
        name: 'Test 1',
      },
      {
        id: 'test2',
        name: 'Test 2',
      },
    ];

    stateServiceStub.featureFlagData$ = of({ TruEst_DEV_DuplicateEstimate: true } as FeatureToggleData);
    stateServiceStub.isProjectsLoaded$ = of(true);
    stateServiceStub.allUserProjects$ = of(userProjects);
    subject.resolve();

    expect(estimatesFacade.loadCustomerEstimates).toHaveBeenCalledWith(userProjects);
  });

  it('should call clearSelectedEstimate from the estimates facade when user projects are loaded so that the project associated with the selected estimate will not be unnecessary loaded if an estimate was previously selected', () => {
    stateServiceStub.isProjectsLoaded$ = of(true);
    estimatesFacade.selectedEstimateId$ = of('id');
    subject.resolve();

    expect(estimatesFacade.clearSelectedEstimate).toHaveBeenCalled();
  });

  it('should not call clearSelectedEstimate from the estimates facade when user projects are loaded so that the project associated with the selected estimate will not be unnecessary loaded if no estimate is selected', () => {
    stateServiceStub.isProjectsLoaded$ = of(true);
    estimatesFacade.selectedEstimateId$ = of(null);
    subject.resolve();

    expect(estimatesFacade.clearSelectedEstimate).not.toHaveBeenCalled();
  });

  it('should not call loadCustomerEstimates from the estimate facade when user projects are not loaded', () => {
    const userProjects = [
      {
        id: 'test1',
        name: 'Test 1',
      },
      {
        id: 'test2',
        name: 'Test 2',
      },
    ];

    stateServiceStub.isProjectsLoaded$ = of(false);
    stateServiceStub.allUserProjects$ = of(userProjects);
    subject.resolve();

    expect(estimatesFacade.loadCustomerEstimates).not.toHaveBeenCalled();
  });
});
