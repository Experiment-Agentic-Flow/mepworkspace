import { fakeAsync, flush, TestBed, tick } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot } from '@angular/router';
import {
  DrawingScalesLoaded,
  DrawingsFacade,
  DrawingsLoaded,
  DrawingsLoadError,
} from '@hcworkspace/shared/estimating/drawings/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { provideMockActions } from '@ngrx/effects/testing';
import { hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { EMPTY, Observable, of } from 'rxjs';
import { delay, take } from 'rxjs/operators';
import { StateService } from '../application-services/state.service';
import { DrawingsResolver } from './drawings.resolver';

describe('DrawingsResolverService', () => {
  let subject: DrawingsResolver;
  let actions$: Observable<any> = <any>{};
  let stateService: StateService;
  let router: Router;

  beforeEach(() => {
    const drawingsFacade: DrawingsFacade = <any>{
      loadAll() {},
      loadAllScales() {},
      getDrawingsWithAnnotations() {},
      get allDrawings$() {
        return;
      },
      get loaded$() {
        return EMPTY;
      },
      get scalesLoaded$() {
        return;
      },
    };
    router = MockService(Router, {
      navigate: jasmine.createSpy('router.navigate'),
      getCurrentNavigation: jasmine.createSpy('router.getCurrentNavigation').and.returnValue({}),
    });

    stateService = MockService(StateService, {
      selectedEstimateId$: EMPTY,
      selectedEstimate$: EMPTY,
      selectedProject$: EMPTY,
      enableTrimbleConnectProjects$: EMPTY,
      setProjectOnEstimateRoute: '',
      getProject: () => {},
    });
    spyOnAllFunctions(stateService);

    TestBed.configureTestingModule({
      providers: [
        DrawingsResolver,
        { provide: DrawingsFacade, useFactory: () => drawingsFacade },
        { provide: Router, useValue: router },
        { provide: StateService, useValue: stateService },
        provideMockActions(() => actions$),
      ],
    });

    subject = TestBed.inject(DrawingsResolver);
  });

  it('should be created', () => {
    expect(subject).toBeTruthy();
  });

  it('should load all drawings', fakeAsync(() => {
    const drawingsFacade = TestBed.inject(DrawingsFacade);
    const loadAllScalesSpy = spyOn(drawingsFacade, 'loadAllScales');
    spyOnProperty(drawingsFacade, 'loaded$').and.returnValue(of(true));

    const route: ActivatedRouteSnapshot = <any>{};
    flush();
    subject.resolve(route, <any>{});
    expect(loadAllScalesSpy).toHaveBeenCalled();
  }));

  it('should redirect to graphical take-off when physical drawings exist', fakeAsync(() => {
    (router.getCurrentNavigation as jasmine.Spy).and.returnValue(<any>{ extras: { state: { waitForResolver: true } } });

    const drawingsLoaded = new DrawingsLoaded([<any>'drawing']);
    const scalesLoaded = new DrawingScalesLoaded([<any>'drawing-scales']);
    actions$ = hot('(ab)', { a: drawingsLoaded, b: scalesLoaded });

    const drawingsFacade = TestBed.inject(DrawingsFacade);
    spyOn(drawingsFacade, 'loadAll');
    spyOn(drawingsFacade, 'loadAllScales');
    spyOnProperty(drawingsFacade, 'loaded$').and.returnValue(hot('a', { a: true }));
    spyOnProperty(drawingsFacade, 'scalesLoaded$').and.returnValue(hot('a', { a: true }));
    spyOnProperty(drawingsFacade, 'allDrawings$').and.returnValue(hot('a', { a: [{ isDigitalDrawing: true }] }));

    const route: ActivatedRouteSnapshot = <any>{};

    const expected$ = hot('(a|)', { a: true });
    expect(subject.resolve(route, <any>{})).toBeObservable(expected$);

    expect(router.navigate).toHaveBeenCalledWith(['estimate-takeoff']);
  }));

  it('should redirect to fullscreen takeoff when no physical drawings exist', () => {
    (router.getCurrentNavigation as jasmine.Spy).and.returnValue(<any>{ extras: { state: { waitForResolver: true } } });

    const drawingsLoaded = new DrawingsLoaded([]);
    const scalesLoaded = new DrawingScalesLoaded([<any>'drawing-scales']);
    actions$ = hot('(ab)', { a: drawingsLoaded, b: scalesLoaded });

    const drawingsFacade = TestBed.inject(DrawingsFacade);
    spyOn(drawingsFacade, 'loadAll');
    spyOnProperty(drawingsFacade, 'loaded$').and.returnValue(hot('a', { a: true }));
    spyOnProperty(drawingsFacade, 'scalesLoaded$').and.returnValue(hot('a', { a: true }));
    spyOnProperty(drawingsFacade, 'allDrawings$').and.returnValue(hot('a', { a: [{ isDigitalDrawing: false }] }));

    const route: ActivatedRouteSnapshot = <any>{};
    const expected$ = hot('(a|)', { a: true });

    expect(subject.resolve(route, <any>{})).toBeObservable(expected$);
    expect(router.navigate).toHaveBeenCalledWith(['graphical-takeoff']);
  });

  it('should NOT perform any redirects when the router state is blank', () => {
    const drawingsLoaded = new DrawingsLoaded([<any>'drawing']);
    const scalesLoaded = new DrawingScalesLoaded([<any>'drawing-scales']);
    actions$ = hot('(ab)', { a: drawingsLoaded, b: scalesLoaded });

    const drawingsFacade = TestBed.inject(DrawingsFacade);
    spyOnProperty(drawingsFacade, 'loaded$').and.returnValue(hot('a', { a: true }));
    spyOnProperty(drawingsFacade, 'scalesLoaded$').and.returnValue(hot('a', { a: true }));
    spyOnProperty(drawingsFacade, 'allDrawings$').and.returnValue(hot('a', { a: [{ isDigitalDrawing: true }] }));

    const route: ActivatedRouteSnapshot = <any>{};

    const expected$ = hot('(a|)', { a: true });
    expect(subject.resolve(route, <any>{})).toBeObservable(expected$);

    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('should NOT perform any redirects when the router state has specified not to wait for the resolver', () => {
    (router.getCurrentNavigation as jasmine.Spy).and.returnValue(<any>{
      extras: { state: { waitForResolver: false } },
    });

    const drawingsLoaded = new DrawingsLoaded([<any>'drawing']);
    const scalesLoaded = new DrawingScalesLoaded([<any>'drawing-scales']);
    actions$ = hot('(ab)', { a: drawingsLoaded, b: scalesLoaded });

    const drawingsFacade = TestBed.inject(DrawingsFacade);
    spyOnProperty(drawingsFacade, 'loaded$').and.returnValue(hot('a', { a: true }));
    spyOnProperty(drawingsFacade, 'scalesLoaded$').and.returnValue(hot('a', { a: true }));
    spyOnProperty(drawingsFacade, 'allDrawings$').and.returnValue(hot('a', { a: [] }));

    const route: ActivatedRouteSnapshot = <any>{};

    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('should NOT perform any redirects when there is an error loading drawings ', () => {
    const drawingsError = new DrawingsLoadError(Error('error'));
    actions$ = hot('a', { a: drawingsError });

    (router.getCurrentNavigation as jasmine.Spy).and.returnValue(<any>{ extras: { state: { waitForResolver: true } } });

    const drawingsFacade = TestBed.inject(DrawingsFacade);
    spyOn(drawingsFacade, 'loadAll');
    spyOnProperty(drawingsFacade, 'allDrawings$').and.returnValue(hot('a', { a: [] }));
    spyOnProperty(drawingsFacade, 'scalesLoaded$').and.returnValue(hot('a', { a: true }));
    spyOnProperty(drawingsFacade, 'loaded$').and.returnValue(hot('a', { a: true }));

    const route: ActivatedRouteSnapshot = <any>{};
    const expected$ = hot('#', null, drawingsError);
    expect(subject.resolve(route, <any>{})).toBeObservable(expected$);
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('should wait until drawings data is available before resolving when the router state has flagged to wait', () => {
    (router.getCurrentNavigation as jasmine.Spy).and.returnValue(<any>{ extras: { state: { waitForResolver: true } } });

    const drawingsLoaded = new DrawingsLoaded([<any>'drawing']);
    const scalesLoaded = new DrawingScalesLoaded([<any>'drawing-scales']);
    actions$ = hot('(ab)', { a: drawingsLoaded, b: scalesLoaded }); // emit frame 0 of the stream

    const drawingsFacade = TestBed.inject(DrawingsFacade);
    spyOn(drawingsFacade, 'loadAll');

    spyOnProperty(drawingsFacade, 'loaded$').and.returnValue(hot('--a--b', { a: false, b: true })); // emit frame 20 and 50
    spyOnProperty(drawingsFacade, 'scalesLoaded$').and.returnValue(hot('a', { a: true })); // emit frame 50
    spyOnProperty(drawingsFacade, 'allDrawings$').and.callFake(() => {
      return hot('------d', { d: ['drawing'] }); // emit frame 60
    });

    const route: ActivatedRouteSnapshot = <any>{};

    const expected$ = hot('------(e|)', { e: true }); // only output should be true at frame 60 based on the composition of the stream (emits at the same time as drawings)

    expect(subject.resolve(route, <any>{})).toBeObservable(expected$);
  });

  it('should redirect to set project page if current estimate does NOT have project linked and have redirect route set for application and have projects feature available', fakeAsync(() => {
    const drawingsFacade = TestBed.inject(DrawingsFacade);
    const route: ActivatedRouteSnapshot = <any>{};
    (router.getCurrentNavigation as jasmine.Spy).and.returnValue(<any>{
      extras: { state: { waitForResolver: false } },
    });
    spyOnProperty(drawingsFacade, 'loaded$').and.returnValue(of(true));
    stateService.selectedEstimate$ = of({ projectId: '' } as Estimate);
    stateService.enableTrimbleConnectProjects$ = of(true).pipe(delay(100));
    stateService.setProjectOnEstimateRoute = 'set-project';

    subject
      .resolve(route, <any>{})
      .pipe(take(1))
      .subscribe(() => {
        // subscribing so that the resolver logic is executed
      });

    expect(router.navigate).not.toHaveBeenCalled();
    tick(100);
    expect(router.navigate).toHaveBeenCalledWith(['set-project']);
  }));

  it('should NOT redirect to set project page if current estimate does have project linked', (done) => {
    const drawingsFacade = TestBed.inject(DrawingsFacade);
    const route: ActivatedRouteSnapshot = <any>{};
    (router.getCurrentNavigation as jasmine.Spy).and.returnValue(<any>{
      extras: { state: { waitForResolver: false } },
    });
    spyOnProperty(drawingsFacade, 'loaded$').and.returnValue(of(true));
    stateService.selectedEstimate$ = of({ projectId: 'projectId' } as Estimate);
    stateService.enableTrimbleConnectProjects$ = of(true);
    stateService.setProjectOnEstimateRoute = 'set-project';

    subject
      .resolve(route, <any>{})
      .pipe(take(1))
      .subscribe((result) => {
        expect(router.navigate).not.toHaveBeenCalled();
        expect(result).toEqual(true);
        done();
      });
  });

  it('should NOT redirect to set project page if current estimate does NOT have redirect route set for application', () => {
    const drawingsFacade = TestBed.inject(DrawingsFacade);
    const route: ActivatedRouteSnapshot = <any>{};
    (router.getCurrentNavigation as jasmine.Spy).and.returnValue(<any>{ extras: { state: { waitForResolver: true } } });
    spyOnProperty(drawingsFacade, 'loaded$').and.returnValue(of(true));
    stateService.enableTrimbleConnectProjects$ = of(true);
    stateService.setProjectOnEstimateRoute = '';

    subject.resolve(route, <any>{});

    expect(router.navigate).not.toHaveBeenCalledWith(['set-project']);
  });

  it('should NOT redirect to set project page if current estimate does NOT have LC_TrimbleConnectProjects feature flag assigned', () => {
    const drawingsFacade = TestBed.inject(DrawingsFacade);
    const route: ActivatedRouteSnapshot = <any>{};
    (router.getCurrentNavigation as jasmine.Spy).and.returnValue(<any>{ extras: { state: { waitForResolver: true } } });
    spyOnProperty(drawingsFacade, 'loaded$').and.returnValue(of(true));
    stateService.enableTrimbleConnectProjects$ = of(false);
    stateService.setProjectOnEstimateRoute = 'set-project';

    subject.resolve(route, <any>{});

    expect(router.navigate).not.toHaveBeenCalledWith(['set-project']);
  });

  it('should get the current project by currentEstimate.projectId and select it', (done) => {
    const projectId = 'projectId';
    stateService.selectedEstimate$ = of({ projectId } as Estimate);
    stateService.selectedProject$ = of({ id: 'other_project_id' } as ProjectResponse);
    stateService.enableTrimbleConnectProjects$ = of(true);
    stateService.setProjectOnEstimateRoute = 'set-project';

    subject
      .resolve({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot)
      .pipe(take(1))
      .subscribe(() => {
        expect(stateService.getProject).toHaveBeenCalledOnceWith(projectId);
        done();
      });
  });
});
