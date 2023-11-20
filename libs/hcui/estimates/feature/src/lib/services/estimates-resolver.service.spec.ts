import { TestBed } from '@angular/core/testing';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { EstimateActions } from '@hcworkspace/shared/estimating/estimates/data-access';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockService } from 'ng-mocks';
import { Observable } from 'rxjs';
import { EstimatesResolverService } from './estimates-resolver.service';
import { hot } from 'jasmine-marbles';

describe('EstimatesResolverService', () => {
  let subject: EstimatesResolverService;
  let actions$: Observable<any> = <any>{};

  beforeEach(() => {
    const estimatesFacade = MockService(HcuiEstimatesFacade);
    spyOnAllFunctions(estimatesFacade)

    TestBed.configureTestingModule({
      providers: [
        EstimatesResolverService,
        { provide: HcuiEstimatesFacade, useFactory: () => estimatesFacade },
        provideMockActions(() => actions$),
      ],
    });

    subject = TestBed.inject(EstimatesResolverService);
  });

  it('should call loadAll on the estimate facade', () => {
    const estimateFacade = TestBed.inject(HcuiEstimatesFacade);
    subject.resolve();

    expect(estimateFacade.loadAll).toHaveBeenCalled();
  });

  it('should emit success if load all estimates successful', () => {
    const estimatesFacade = TestBed.inject(HcuiEstimatesFacade);

    actions$ = hot('-a', { a: EstimateActions.loadAllEstimatesSuccess({ estimates: [] })});

    const expected$ = hot('-(b|)', { b: true });

    expect(subject.resolve()).toBeObservable(expected$);
    expect(estimatesFacade.loadAll).toHaveBeenCalled();
  });

  it('should emit an error if there is an error loading all estimates', () => {
    const estimatesFacade = TestBed.inject(HcuiEstimatesFacade);

    const loadAllEstimatesError = EstimateActions.loadAllEstimatesFailure({ error: Error('error') });
    actions$ = hot('a', { a: loadAllEstimatesError });

    const expected$ = hot('#', null, loadAllEstimatesError);

    expect(subject.resolve()).toBeObservable(expected$);
    expect(estimatesFacade.loadAll).toHaveBeenCalled();
  });
});
