import { TestBed } from '@angular/core/testing';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { EstimateActions } from '@hcworkspace/hcui/estimates/data-access';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockService } from 'ng-mocks';
import { Observable } from 'rxjs';
import { EstimatesWithoutProjectResolverService } from './estimates-without-project-resolver.service';
import { hot } from 'jasmine-marbles';

describe('EstimatesWithoutProjectResolverService', () => {
  let subject: EstimatesWithoutProjectResolverService;
  let actions$: Observable<any> = <any>{};

  beforeEach(() => {
    const estimatesFacade = MockService(HcuiEstimatesFacade);
    spyOnAllFunctions(estimatesFacade)

    TestBed.configureTestingModule({
      providers: [
        EstimatesWithoutProjectResolverService,
        { provide: HcuiEstimatesFacade, useFactory: () => estimatesFacade },
        provideMockActions(() => actions$),
      ],
    });

    subject = TestBed.inject(EstimatesWithoutProjectResolverService);
  });

  it('should call checkEstimatesWithoutProject on the estimate facade', () => {
    const estimateFacade = TestBed.inject(HcuiEstimatesFacade);
    subject.resolve();

    expect(estimateFacade.checkEstimatesWithoutProject).toHaveBeenCalled();
  });

  it('should emit success if checking estimates without project successful', () => {
    const estimatesFacade = TestBed.inject(HcuiEstimatesFacade);

    actions$ = hot('-a', { a: EstimateActions.setHasEstimatesWithoutProject({ hasEstimatesWithoutProject: true }) });

    const expected$ = hot('-(b|)', { b: true });

    expect(subject.resolve()).toBeObservable(expected$);
    expect(estimatesFacade.checkEstimatesWithoutProject).toHaveBeenCalled();
  });

  it('should emit an error if there is an error checking estimates without project', () => {
    const estimatesFacade = TestBed.inject(HcuiEstimatesFacade);

    const checkEstimatesError = EstimateActions.hasEstimatesWithoutProjectError({ error: Error('error') });
    actions$ = hot('a', { a: checkEstimatesError });

    const expected$ = hot('#', null, checkEstimatesError);

    expect(subject.resolve()).toBeObservable(expected$);
    expect(estimatesFacade.checkEstimatesWithoutProject).toHaveBeenCalled();
  });
});
