import { TestBed } from '@angular/core/testing';
import { AllEstimatesResolverService } from './all-estimates-resolver.service';
import { Observable, of } from 'rxjs';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { EstimateActions } from '@hcworkspace/shared/estimating/estimates/data-access';
import { StateService } from '../application-services/state.service';
import { provideMockActions } from '@ngrx/effects/testing';
import { hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { Action } from '@ngrx/store';

describe('AllEstimatesResolverService', () => {
  let service: AllEstimatesResolverService;
  let actions$: Observable<Action>;
  let stateService: StateService;
  
  beforeEach(() => {
    const estimatesFacade = MockService(HcuiEstimatesFacade);
    spyOnAllFunctions(estimatesFacade);

    stateService = MockService(StateService);
    stateService.userId$ = of('test');
    stateService.allUserProjects$ = of([]);
    stateService.isProjectsLoaded$ = of(true);
    stateService.loadCustomerProjects = () => { };
    spyOnAllFunctions(stateService);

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
    stateService.isProjectsLoaded$ = of(false);
    stateService.allUserProjects$ = of([]);

    const checkEstimatesError = EstimateActions.loadAllEstimatesInfoFailure({ error: 'error' });
    actions$ = hot('a', { a: checkEstimatesError });

    const expected$ = hot('#', null, checkEstimatesError);

    expect(service.resolve()).toBeObservable(expected$);

  });

  it('should emit success when customer estimates are loaded successful ', () => {
    const estimateFacade = TestBed.inject(HcuiEstimatesFacade);
    actions$ = hot('-a', { a: EstimateActions.loadAllEstimatesInfoSuccess({ estimates: [] }) });
    const expected$ = hot('-(b|)', { b: true });

    expect(service.resolve()).toBeObservable(expected$);
    expect(estimateFacade.loadAllEstimatesInfo).toHaveBeenCalled();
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

    stateService.isProjectsLoaded$ = of(true);
    stateService.allUserProjects$ = of(userProjects);
    const estimateFacade = TestBed.inject(HcuiEstimatesFacade);
    service.resolve();

    expect(estimateFacade.loadAllEstimatesInfo).toHaveBeenCalledWith(userProjects);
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

    stateService.isProjectsLoaded$ = of(false);
    stateService.allUserProjects$ = of(userProjects);
    const estimateFacade = TestBed.inject(HcuiEstimatesFacade);
    service.resolve();

    expect(estimateFacade.loadAllEstimatesInfo).not.toHaveBeenCalled();
  });

});
