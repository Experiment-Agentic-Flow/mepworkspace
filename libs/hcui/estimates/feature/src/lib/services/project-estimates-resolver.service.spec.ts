import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot } from '@angular/router';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { LayersFacade } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { EstimateActions } from '@hcworkspace/shared/estimating/estimates/data-access';
import { provideMockActions } from '@ngrx/effects/testing';
import { hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { NEVER, Observable, of } from 'rxjs';
import { ProjectEstimatesResolverService } from './project-estimates-resolver.service';

describe('ProjectEstimatesResolverService', () => {
  let subject: ProjectEstimatesResolverService;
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

    const activatedRouteMock = <any>{
      paramMap: {
        get() {},
      },
    };

    TestBed.configureTestingModule({
      providers: [
        ProjectEstimatesResolverService,
        { provide: HcuiEstimatesFacade, useFactory: () => estimatesFacade },
        { provide: StylesFacade, useFactory: () => stylesFacadeStub },
        { provide: DrawingsFacade, useFactory: () => drawingsFacadeStub },
        { provide: LayersFacade, useFactory: () => layersFacadeStub },
        { provide: ActivatedRouteSnapshot, useValue: activatedRouteMock },
        provideMockActions(() => actions$),
      ],
    });

    subject = TestBed.inject(ProjectEstimatesResolverService);
  });

  it('should load the list of estimates by project id', () => {
    const estimatesFacade = TestBed.inject(HcuiEstimatesFacade);

    const activatedRouteSub = <any>TestBed.inject(ActivatedRouteSnapshot);
    activatedRouteSub.paramMap.get = () => {
        return 'projectId';
    };

    const estimatesLoaded = EstimateActions.loadEstimatesSuccess({ estimates: [] });
    actions$ = hot('a', { a: estimatesLoaded });

    estimatesFacade.loaded$ = hot('-bc', { b: false, c: true });
    estimatesFacade.nextEstimate$ = of(null);

    const expected$ = hot('--(d|))', { d: true });

    expect(subject.resolve(activatedRouteSub, <any>{})).toBeObservable(expected$);
    expect(estimatesFacade.loadByProjectId).toHaveBeenCalled();
  });

  it('should emit an error if there is an error loading estimates', () => {
    const estimatesFacade = TestBed.inject(HcuiEstimatesFacade);
    const activatedRouteSub = <any>TestBed.inject(ActivatedRouteSnapshot);
    activatedRouteSub.paramMap.get = () => {
        return 'projectId';
    };

    const estimatesLoadError = EstimateActions.loadEstimatesFailure({ error: Error('error') });
    actions$ = hot('a', { a: estimatesLoadError });

    estimatesFacade.loaded$ = hot('-bc', { b: false, c: true });
    estimatesFacade.nextEstimate$ = of(null);

    const expected$ = hot('#', null, estimatesLoadError);

    expect(subject.resolve(activatedRouteSub, <any>{})).toBeObservable(expected$);
    expect(estimatesFacade.loadByProjectId).toHaveBeenCalled();
  });

  it('should reset the selected style to default', () => {
    const stylesFacade = TestBed.inject(StylesFacade);
    const activatedRouteSub = <any>TestBed.inject(ActivatedRouteSnapshot);
    activatedRouteSub.paramMap.get = () => {
        return 'projectId';
    };
    subject.resolve(activatedRouteSub, <any>{});
    expect(stylesFacade.resetActiveStyle).toHaveBeenCalled();
  });

  it('should clear the job styles', () => {
    const stylesFacade = TestBed.inject(StylesFacade);
    const activatedRouteSub = <any>TestBed.inject(ActivatedRouteSnapshot);
    activatedRouteSub.paramMap.get = () => {
        return 'projectId';
    };
    subject.resolve(activatedRouteSub, <any>{});
    expect(stylesFacade.clearJobStyles).toHaveBeenCalled();
  });

  it('should call sort drawings to reset activeSort to name and asc', () => {
    const drawingsFacade = TestBed.inject(DrawingsFacade);
    const activatedRouteSub = <any>TestBed.inject(ActivatedRouteSnapshot);
    activatedRouteSub.paramMap.get = () => {
        return 'projectId';
    };
    subject.resolve(activatedRouteSub, <any>{});
    expect(drawingsFacade.sortDrawings).toHaveBeenCalled();
  });

  it('should reset the selected layer to default', () => {
    const layersFacade = TestBed.inject(LayersFacade);
    const activatedRouteSub = <any>TestBed.inject(ActivatedRouteSnapshot);
    activatedRouteSub.paramMap.get = () => {
        return 'projectId';
    };
    subject.resolve(activatedRouteSub, <any>{});
    expect(layersFacade.resetActiveLayer).toHaveBeenCalled();
  });
});
