import { fakeAsync, TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router } from '@angular/router';
import { AutocountApi } from '@hcworkspace/shared/estimating/autocount/api';
import { DrawingsFacade, drawingsLoaded, drawingsLoadError } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { provideMockActions } from '@ngrx/effects/testing';
import { hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, Observable } from 'rxjs';
import { StateService } from '../application-services/state.service';
import { DrawingsResolver } from './drawings.resolver';

describe('DrawingsResolverService', () => {
  let subject: DrawingsResolver;
  let actions$: Observable<any> = <any>{};
  let stateService: StateService;
  let router: Router;
  let autocountApi: AutocountApi;

  beforeEach(() => {
    autocountApi = MockService(AutocountApi, {
      loadDoneAIDetectionsForEstimate: jasmine.createSpy('loadDoneAIDetectionsForEstimate'),
      activeContext$: EMPTY,
      runAIForSelectedDrawings: jasmine.createSpy('runAIForSelectedDrawings'),
    });

    const drawingsFacade: DrawingsFacade = <any>{
      loadAll() {},
      getDrawingsWithAnnotations() {},
      get allActiveDrawings$() {
        return EMPTY;
      },
      get loaded$() {
        return EMPTY;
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
      getProject: () => {},
    });
    spyOnAllFunctions(stateService);

    TestBed.configureTestingModule({
      providers: [
        DrawingsResolver,
        { provide: AutocountApi, useValue: autocountApi },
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

  it('should redirect to graphical take-off when physical drawings exist', fakeAsync(() => {
    (router.getCurrentNavigation as jasmine.Spy).and.returnValue(<any>{ extras: { state: { waitForResolver: true } } });
    const drawing1 = { name: 'drawing1', isDigitalDrawing: true } as Drawing;
    const drawingsLoaded = drawingsLoaded({ drawings: [drawing1] });
    actions$ = hot('a', { a: drawingsLoaded });

    const drawingsFacade = TestBed.inject(DrawingsFacade);
    spyOnProperty(drawingsFacade, 'loaded$').and.returnValue(hot('a', { a: true }));

    const expected$ = hot('(a|)', { a: true });
    expect(subject.resolve()).toBeObservable(expected$);

    expect(router.navigate).toHaveBeenCalledWith(['estimate-takeoff']);
  }));

  it('should redirect to fullscreen takeoff when no physical drawings exist', () => {
    (router.getCurrentNavigation as jasmine.Spy).and.returnValue(<any>{ extras: { state: { waitForResolver: true } } });
    const drawing1 = { name: 'drawing1', isDigitalDrawing: false } as Drawing;
    const drawingsLoaded = drawingsLoaded({ drawings: [drawing1] });
    actions$ = hot('a', { a: drawingsLoaded });

    const drawingsFacade = TestBed.inject(DrawingsFacade);
    spyOnProperty(drawingsFacade, 'loaded$').and.returnValue(hot('a', { a: true }));

    const route: ActivatedRouteSnapshot = <any>{};
    const expected$ = hot('(a|)', { a: true });

    expect(subject.resolve()).toBeObservable(expected$);
    expect(router.navigate).toHaveBeenCalledWith(['graphical-takeoff']);
  });

  it('should NOT perform any redirects when the router state is blank', () => {
    const drawing1 = { name: 'drawing1', isDigitalDrawing: true } as Drawing;
    const drawingsLoaded = drawingsLoaded({ drawings: [drawing1] });
    actions$ = hot('a', { a: drawingsLoaded });

    const drawingsFacade = TestBed.inject(DrawingsFacade);
    spyOnProperty(drawingsFacade, 'loaded$').and.returnValue(hot('a', { a: true }));

    const route: ActivatedRouteSnapshot = <any>{};

    const expected$ = hot('(a|)', { a: true });
    expect(subject.resolve()).toBeObservable(expected$);

    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('should NOT perform any redirects when the router state has specified not to wait for the resolver', () => {
    (router.getCurrentNavigation as jasmine.Spy).and.returnValue(<any>{
      extras: { state: { waitForResolver: false } },
    });

    const drawingsLoaded = drawingsLoaded({ drawings: [<any>'drawing'] });
    actions$ = hot('a', { a: drawingsLoaded });

    const drawingsFacade = TestBed.inject(DrawingsFacade);
    spyOnProperty(drawingsFacade, 'loaded$').and.returnValue(hot('a', { a: true }));

    const route: ActivatedRouteSnapshot = <any>{};

    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('should NOT perform any redirects when there is an error loading drawings ', () => {
    const drawingsError = drawingsLoadError({ error: Error('error') });
    actions$ = hot('a', { a: drawingsError });

    (router.getCurrentNavigation as jasmine.Spy).and.returnValue(<any>{ extras: { state: { waitForResolver: true } } });

    const drawingsFacade = TestBed.inject(DrawingsFacade);
    spyOnProperty(drawingsFacade, 'loaded$').and.returnValue(hot('a', { a: true }));

    const route: ActivatedRouteSnapshot = <any>{};
    const expected$ = hot('#', null, drawingsError);
    expect(subject.resolve()).toBeObservable(expected$);
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('should load done AI detections for the selected estimate', (done) => {
    const estimateId = '123';

    const selectedEstimateId$ = new BehaviorSubject(estimateId);
    stateService.selectedEstimateId$ = selectedEstimateId$;

    subject.resolve().subscribe((result) => {
      expect(autocountApi.loadDoneAIDetectionsForEstimate).toHaveBeenCalledWith(estimateId);
      done();
    });
  });
});
