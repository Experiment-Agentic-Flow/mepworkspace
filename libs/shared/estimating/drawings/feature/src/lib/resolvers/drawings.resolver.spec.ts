import { fakeAsync, flush, TestBed, tick } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot } from '@angular/router';
import {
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
import { Drawing } from "@hcworkspace/shared/estimating/drawings/model";

describe('DrawingsResolverService', () => {
  let subject: DrawingsResolver;
  let actions$: Observable<any> = <any>{};
  let stateService: StateService;
  let router: Router;

  beforeEach(() => {
    const drawingsFacade: DrawingsFacade = <any>{
      loadAll() {},
      getDrawingsWithAnnotations() {},
      get allDrawings$() {
        return;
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
      shouldResolveProject: false,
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

  it('should redirect to graphical take-off when physical drawings exist', fakeAsync(() => {
    (router.getCurrentNavigation as jasmine.Spy).and.returnValue(<any>{ extras: { state: { waitForResolver: true } } });
    const drawing1 = { name: "drawing1", isDigitalDrawing: true} as Drawing;
    const drawingsLoaded = new DrawingsLoaded([drawing1]);
    actions$ = hot('a', { a: drawingsLoaded });

    const drawingsFacade = TestBed.inject(DrawingsFacade);
    spyOnProperty(drawingsFacade, 'loaded$').and.returnValue(hot('a', { a: true }));

    const route: ActivatedRouteSnapshot = <any>{};

    const expected$ = hot('(a|)', { a: true });
    expect(subject.resolve(route, <any>{})).toBeObservable(expected$);

    expect(router.navigate).toHaveBeenCalledWith(['estimate-takeoff']);
  }));

  it('should redirect to fullscreen takeoff when no physical drawings exist', () => {
    (router.getCurrentNavigation as jasmine.Spy).and.returnValue(<any>{ extras: { state: { waitForResolver: true } } });
    const drawing1 = { name: "drawing1", isDigitalDrawing: false} as Drawing;
    const drawingsLoaded = new DrawingsLoaded([drawing1]);
    actions$ = hot('a', { a: drawingsLoaded });

    const drawingsFacade = TestBed.inject(DrawingsFacade);
    spyOnProperty(drawingsFacade, 'loaded$').and.returnValue(hot('a', { a: true }));

    const route: ActivatedRouteSnapshot = <any>{};
    const expected$ = hot('(a|)', { a: true });

    expect(subject.resolve(route, <any>{})).toBeObservable(expected$);
    expect(router.navigate).toHaveBeenCalledWith(['graphical-takeoff']);
  });

  it('should NOT perform any redirects when the router state is blank', () => {
    const drawing1 = { name: "drawing1", isDigitalDrawing: true} as Drawing;
    const drawingsLoaded = new DrawingsLoaded([drawing1]);
    actions$ = hot('a', { a: drawingsLoaded });

    const drawingsFacade = TestBed.inject(DrawingsFacade);
    spyOnProperty(drawingsFacade, 'loaded$').and.returnValue(hot('a', { a: true }));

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
    actions$ = hot('a', { a: drawingsLoaded });

    const drawingsFacade = TestBed.inject(DrawingsFacade);
    spyOnProperty(drawingsFacade, 'loaded$').and.returnValue(hot('a', { a: true }));

    const route: ActivatedRouteSnapshot = <any>{};

    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('should NOT perform any redirects when there is an error loading drawings ', () => {
    const drawingsError = new DrawingsLoadError(Error('error'));
    actions$ = hot('a', { a: drawingsError });

    (router.getCurrentNavigation as jasmine.Spy).and.returnValue(<any>{ extras: { state: { waitForResolver: true } } });

    const drawingsFacade = TestBed.inject(DrawingsFacade);
    spyOnProperty(drawingsFacade, 'loaded$').and.returnValue(hot('a', { a: true }));

    const route: ActivatedRouteSnapshot = <any>{};
    const expected$ = hot('#', null, drawingsError);
    expect(subject.resolve(route, <any>{})).toBeObservable(expected$);
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('should get the current project by currentEstimate.projectId and select it', (done) => {
    const projectId = 'projectId';
    stateService.selectedEstimate$ = of({ projectId } as Estimate);
    stateService.selectedProject$ = of({ id: 'other_project_id' } as ProjectResponse);
    stateService.enableTrimbleConnectProjects$ = of(true);
    stateService.shouldResolveProject = true;

    subject
      .resolve({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot)
      .pipe(take(1))
      .subscribe(() => {
        expect(stateService.getProject).toHaveBeenCalledOnceWith(projectId);
        done();
      });
  });
});
