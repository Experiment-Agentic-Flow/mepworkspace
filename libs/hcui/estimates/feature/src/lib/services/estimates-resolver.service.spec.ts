import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { EstimateActions } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Estimate, EstimateWithCustomerId } from '@hcworkspace/shared/estimating/estimates/model';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';
import { LayersFacade } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { provideMockActions } from '@ngrx/effects/testing';
import { hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, NEVER, Observable, of } from 'rxjs';
import { StateService } from '../application-services/state.service';
import { EstimatesResolverService } from './estimates-resolver.service';

describe('EstimatesResolverService', () => {
  let subject: EstimatesResolverService;
  let actions$: Observable<any> = <any>{};

  beforeEach(() => {
    const estimatesFacade = MockService(HcuiEstimatesFacade);
    spyOnAllFunctions(estimatesFacade);
    estimatesFacade.loaded$ = NEVER;
    estimatesFacade.nextEstimate$ = NEVER;

    const stylesFacadeStub = MockService(StylesFacade);
    const layersFacadeStub = MockService(LayersFacade);
    spyOnAllFunctions(stylesFacadeStub);
    spyOnAllFunctions(layersFacadeStub);

    const drawingsFacadeStub = MockService(DrawingsFacade);
    spyOnAllFunctions(drawingsFacadeStub);

    const router = MockService(Router);
    spyOnAllFunctions(router);

    const stateService = MockService(StateService);
    stateService.featureFlagData$ = EMPTY;

    TestBed.configureTestingModule({
      providers: [
        EstimatesResolverService,
        { provide: HcuiEstimatesFacade, useFactory: () => estimatesFacade },
        { provide: StylesFacade, useFactory: () => stylesFacadeStub },
        { provide: DrawingsFacade, useFactory: () => drawingsFacadeStub },
        { provide: LayersFacade, useFactory: () => layersFacadeStub },
        { provide: Router, useFactory: () => router },
        { provide: StateService, useValue: stateService },
        provideMockActions(() => actions$),
      ],
    });

    subject = TestBed.inject(EstimatesResolverService);
  });

  it('should load the list of estimates', () => {
    const estimatesFacade = TestBed.inject(HcuiEstimatesFacade);

    const estimatesLoaded = EstimateActions.loadEstimatesSuccess({ estimates: [] });
    actions$ = hot('a', { a: estimatesLoaded });

    estimatesFacade.loaded$ = hot('-bc', { b: false, c: true });
    estimatesFacade.nextEstimate$ = of(null);

    const expected$ = hot('--(d|))', { d: true });

    expect(subject.resolve(<any>{}, <any>{})).toBeObservable(expected$);
    expect(estimatesFacade.loadAll).toHaveBeenCalled();
  });

  describe('when next estimate was set', () => {
    it('should select next estimate and navigate to drawings', () => {
      const estimate = {
        id: 'test-jobId ',
        customerId: 'test-customerId',
        name: 'estimate-name',
      } as EstimateWithCustomerId;

      const router = TestBed.inject(Router);

      const estimatesFacade = TestBed.inject(HcuiEstimatesFacade);

      const stateService = TestBed.inject(StateService);
      stateService.featureFlagData$ = of({} as FeatureToggleData);

      const estimatesLoaded = EstimateActions.loadEstimatesSuccess({ estimates: [] });
      actions$ = hot('a', { a: estimatesLoaded });

      estimatesFacade.loaded$ = hot('a', { a: true });
      estimatesFacade.nextEstimate$ = hot('a', { a: estimate });
      const selectedEstimate$ = new BehaviorSubject<Estimate>(null);
      estimatesFacade.selectedEstimate$ = selectedEstimate$;
      (estimatesFacade.selectNextEstimate as jasmine.Spy).and.callFake(() => {
        selectedEstimate$.next(estimate);
      });

      const expected$ = hot('(a|)', { a: true });
      expect(subject.resolve(<any>{}, <any>{})).toBeObservable(expected$);

      expect(estimatesFacade.selectNextEstimate).toHaveBeenCalled();
      expect(estimatesFacade.loadAll).not.toHaveBeenCalled();
      expect(router.navigate).toHaveBeenCalledWith(['drawings']);
    });
  });

  it('should reset the selected style to default', () => {
    const stylesFacade = TestBed.inject(StylesFacade);
    subject.resolve(<any>{}, <any>{});
    expect(stylesFacade.resetActiveStyle).toHaveBeenCalled();
  });

  it('should call sort drawings to reset activeSort to name and asc', () => {
    const drawingsFacade = TestBed.inject(DrawingsFacade);
    subject.resolve(<any>{}, <any>{});
    expect(drawingsFacade.sortDrawings).toHaveBeenCalled();
  });

  it('should reset the selected layer to default', () => {
    const layersFacade = TestBed.inject(LayersFacade);
    subject.resolve(<any>{}, <any>{});
    expect(layersFacade.resetActiveLayer).toHaveBeenCalled();
  });

  it('should emit an error if there is an error loading estimates', () => {
    const estimatesFacade = TestBed.inject(HcuiEstimatesFacade);

    const estimatesLoadError = EstimateActions.loadEstimatesFailure({ error: Error('error') });
    actions$ = hot('a', { a: estimatesLoadError });

    estimatesFacade.loaded$ = hot('-bc', { b: false, c: true });
    estimatesFacade.nextEstimate$ = of(null);

    const expected$ = hot('#', null, estimatesLoadError);

    expect(subject.resolve(<any>{}, <any>{})).toBeObservable(expected$);
    expect(estimatesFacade.loadAll).toHaveBeenCalled();
  });
});
