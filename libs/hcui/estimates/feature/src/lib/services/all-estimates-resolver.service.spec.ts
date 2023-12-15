import { TestBed } from '@angular/core/testing';
import { AllEstimatesResolverService } from './all-estimates-resolver.service';
import { Observable, of } from 'rxjs';
import { EstimateActions, HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { StateService } from '../application-services/state.service';
import { provideMockActions } from '@ngrx/effects/testing';
import { hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';

describe('AllEstimatesResolverService', () => {
  let service: AllEstimatesResolverService;
  let actions$: Observable<any> = <any>{};

  beforeEach(() => {
    const estimatesFacade = MockService(HcuiEstimatesFacade);
    spyOnAllFunctions(estimatesFacade);


    const stateService = MockService(StateService);
    spyOnAllFunctions(stateService);
    stateService.userId$ = of('test');
    stateService.allUserProjects$ = of([]);
    stateService.isProjectsLoaded$ = of(true);

    TestBed.configureTestingModule({
      providers: [
        AllEstimatesResolverService,
        { provide: HcuiEstimatesFacade, useFactory: () => estimatesFacade },
        { provide: StateService, useFactory: () => stateService },
        provideMockActions(() => actions$),
      ],
    });
    service = TestBed.inject(AllEstimatesResolverService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should emit an error if there is an error when load customer estimates', () => {
    const stateService = TestBed.inject(StateService);
    spyOn(stateService, 'loadCustomerProjects');
    stateService.isProjectsLoaded$ = of(false);
    stateService.allUserProjects$ = of([]);

    const checkEstimatesError = EstimateActions.loadCustomerEstimatesFailed({ errorMessage: 'error' });
    actions$ = hot('a', { a: checkEstimatesError });

    const expected$ = hot('#', null, checkEstimatesError);

    expect(service.resolve()).toBeObservable(expected$);
    expect(stateService.loadCustomerProjects).toHaveBeenCalled();
  });

  it('should emit success when load customer estimates successful', () => {
    const estimates = [
      {
        id: 'a',
        name: 'estimate 1',
        projectName: 'project 1',
        projectId: '231231',
        estimatorName: 'test 1',
        dueDate: new Date(),
        createdDate: new Date(),
        status: 'Draft',
      },
    ];

    const stateService = TestBed.inject(StateService);
    spyOn(stateService, 'loadCustomerProjects').and.returnValues(estimates);
    stateService.isProjectsLoaded$ = of(true);
    stateService.allUserProjects$ = of([
      {
        id: 'test1',
        name: 'Test 1',
      },
    ]);
    const estimateFacade = TestBed.inject(HcuiEstimatesFacade);
    actions$ = hot('-a', { a: EstimateActions.loadCustomerEstimatesSuccess({ allEstimates: [] }) });
    const expected$ = hot('-(b|)', { b: true });

    expect(service.resolve()).toBeObservable(expected$);
    expect(estimateFacade.loadCustomerEstimates).toHaveBeenCalled();
  });
});
