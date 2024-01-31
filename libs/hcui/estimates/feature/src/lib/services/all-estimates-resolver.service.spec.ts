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

    TestBed.configureTestingModule({
      providers: [
        AllEstimatesResolverService,
        { provide: HcuiEstimatesFacade, useFactory: () => estimatesFacade },
        provideMockActions(() => actions$),
      ],
    });
    service = TestBed.inject(AllEstimatesResolverService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should emit an error if there is an error when load customer estimates', () => {
    const estimateFacade = TestBed.inject(HcuiEstimatesFacade);

    const checkEstimatesError = EstimateActions.loadCustomerEstimatesFailed({ errorMessage: 'error' });
    actions$ = hot('a', { a: checkEstimatesError });

    const expected$ = hot('#', null, checkEstimatesError);

    expect(service.resolve()).toBeObservable(expected$);
    expect(estimateFacade.loadCustomerEstimates).toHaveBeenCalled();

  });

  it('should emit success when customer estimates are loaded successful ', () => {
    const estimateFacade = TestBed.inject(HcuiEstimatesFacade);
    actions$ = hot('-a', { a: EstimateActions.loadCustomerEstimatesSuccess({ allEstimates: [] }) });
    const expected$ = hot('-(b|)', { b: true });

    expect(service.resolve()).toBeObservable(expected$);
    expect(estimateFacade.loadCustomerEstimates).toHaveBeenCalled();
  });

  it('should call loadCustomerEstimates on the estimate facade', () => {
    const estimateFacade = TestBed.inject(HcuiEstimatesFacade);
    service.resolve();

    expect(estimateFacade.loadCustomerEstimates).toHaveBeenCalled();
  });
});
