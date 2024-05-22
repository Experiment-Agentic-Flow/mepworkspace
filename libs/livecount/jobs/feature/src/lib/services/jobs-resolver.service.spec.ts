import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot } from '@angular/router';
import { LayersFacade } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { EstimateActions, EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Estimate, EstimateWithCustomerId } from '@hcworkspace/shared/estimating/estimates/model';
import { provideMockActions } from '@ngrx/effects/testing';
import { hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, NEVER, Observable, of } from 'rxjs';
import { JobsResolverService } from './jobs-resolver.service';
import { Action } from '@ngrx/store';

describe('JobsResolverService', () => {
  let subject: JobsResolverService;
  let actions$: Observable<Action>;
  let estimatesFacade: EstimatesFacade;
  let stylesFacadeStub: StylesFacade;
  let layersFacadeStub: LayersFacade;
  let drawingsFacadeStub: DrawingsFacade;
  let router: Router;

  beforeEach(() => {
    estimatesFacade = MockService(EstimatesFacade, {
      loaded$: NEVER,
      nextEstimate$: NEVER,
    });
    spyOnAllFunctions(estimatesFacade);

    stylesFacadeStub = MockService(StylesFacade);
    spyOnAllFunctions(stylesFacadeStub);

    layersFacadeStub = MockService(LayersFacade);
    spyOnAllFunctions(layersFacadeStub);

    drawingsFacadeStub = MockService(DrawingsFacade);
    spyOnAllFunctions(drawingsFacadeStub);

    router = MockService(Router);
    spyOnAllFunctions(router);

    TestBed.configureTestingModule({
      providers: [
        JobsResolverService,
        { provide: EstimatesFacade, useFactory: () => estimatesFacade },
        { provide: StylesFacade, useFactory: () => stylesFacadeStub },
        { provide: DrawingsFacade, useFactory: () => drawingsFacadeStub },
        { provide: LayersFacade, useFactory: () => layersFacadeStub },
        { provide: Router, useFactory: () => router },
        provideMockActions(() => actions$),
      ],
    });

    subject = TestBed.inject(JobsResolverService);
  });

  it('should load the list of jobs', () => {
    const estimatesLoaded = EstimateActions.loadAllEstimatesInfoSuccess({ estimates: [] });
    actions$ = hot('a', { a: estimatesLoaded });

    estimatesFacade.loaded$ = hot('-bc', { b: false, c: true });
    estimatesFacade.nextEstimate$ = of(null);

    const expected$ = hot('--(d|))', { d: true });

    expect(subject.resolve({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot)).toBeObservable(expected$);
    expect(estimatesFacade.loadAllEstimatesInfo).toHaveBeenCalled();
  });

  describe('when next estimate was set', () => {
    it('should select next estimate and navigate to drawings', () => {
      const estimate = {
        id: 'test-jobId ',
        customerId: 'test-customerId',
        name: 'estimate-name',
      } as EstimateWithCustomerId;

      const estimatesLoaded = EstimateActions.loadAllEstimatesInfoSuccess({ estimates: [] });
      actions$ = hot('a', { a: estimatesLoaded });

      estimatesFacade.loaded$ = hot('a', { a: true });
      estimatesFacade.nextEstimate$ = hot('a', { a: estimate });
      const selectedEstimate$ = new BehaviorSubject<Estimate>(null);
      estimatesFacade.selectedEstimate$ = selectedEstimate$;
      (estimatesFacade.selectNextEstimate as jasmine.Spy).and.callFake(() => {
        selectedEstimate$.next(estimate);
      });

      const expected$ = hot('(a|)', { a: true });
      expect(subject.resolve({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot)).toBeObservable(expected$);

      expect(estimatesFacade.selectNextEstimate).toHaveBeenCalled();
      expect(estimatesFacade.loadAllEstimatesInfo).not.toHaveBeenCalled();
      expect(router.navigate).toHaveBeenCalledWith(['drawings']);
    });
  });

  it('should reset the selected style to default', () => {
    subject.resolve({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot);
    expect(stylesFacadeStub.resetActiveStyle).toHaveBeenCalled();
  });

  it('should clear the job styles', () => {
    subject.resolve({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot);
    expect(stylesFacadeStub.clearJobStyles).toHaveBeenCalled();
  });

  it('should call sort drawings to reset activeSort to name and asc', () => {
    subject.resolve({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot);
    expect(drawingsFacadeStub.sortDrawings).toHaveBeenCalled();
  });

  it('should reset the selected layer to default', () => {    
    subject.resolve({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot);
    expect(layersFacadeStub.resetActiveLayer).toHaveBeenCalled();
  });

  it('should emit an error if there is an error loading jobs', () => {    
    const estimatesLoadError = EstimateActions.loadAllEstimatesInfoFailure({ error: Error('error') });
    actions$ = hot('a', { a: estimatesLoadError });

    estimatesFacade.loaded$ = hot('-bc', { b: false, c: true });
    estimatesFacade.nextEstimate$ = of(null);

    const expected$ = hot('#', null, estimatesLoadError);

    expect(subject.resolve({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot)).toBeObservable(expected$);
    expect(estimatesFacade.loadAllEstimatesInfo).toHaveBeenCalled();
  });
});
