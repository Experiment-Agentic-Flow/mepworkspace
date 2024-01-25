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
  let stateService: StateService;
  beforeEach(() => {
    const estimatesFacade = MockService(HcuiEstimatesFacade);
    spyOnAllFunctions(estimatesFacade);

    stateService = MockService(StateService);
    stateService.userId$ = of('test');
    stateService.allUserProjects$ = of([]);
    stateService.isProjectsLoaded$ = of(true);
    stateService.loadCustomerProjects = () => {};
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

    const checkEstimatesError = EstimateActions.loadCustomerEstimatesFailed({ errorMessage: 'error' });
    actions$ = hot('a', { a: checkEstimatesError });

    const expected$ = hot('#', null, checkEstimatesError);

    expect(service.resolve()).toBeObservable(expected$);
    expect(stateService.loadCustomerProjects).toHaveBeenCalled();
  });

  it('should emit success call loadCustomerEstimates when projects are loaded', () => {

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

  it('should call loadCustomerProjects when projects are not loaded', () => {

    stateService.isProjectsLoaded$ = of(false);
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
    expect(stateService.loadCustomerProjects).toHaveBeenCalled();
  });
});
