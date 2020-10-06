import { TestBed, flushMicrotasks, fakeAsync } from '@angular/core/testing';

import { DrawingsResolverService } from './drawings-resolver.service';
import { ActivatedRouteSnapshot, Router } from '@angular/router';
import { Observable, of } from 'rxjs';
import { hot, cold, getTestScheduler } from 'jasmine-marbles';
import { DrawingsFacade, DrawingsLoaded, DrawingsLoadError, DrawingScalesLoaded } from '@hcworkspace/hcui/drawings/data-access';
import { provideMockActions } from '@ngrx/effects/testing';

describe('DrawingsResolverService', () => {

  let subject: DrawingsResolverService;
  let actions$: Observable<any> = <any>{};

  beforeEach(() => {

    const drawingsFacade: DrawingsFacade = <any>{
      loadAll() { },
      loadAllScales() { },
      get allDrawings$() { return; },
      get loaded$() { return; },
      get scalesLoaded$() { return; }
    };
    const router: Router = <any>{ navigate() { }, getCurrentNavigation() { } };
    
    TestBed.configureTestingModule({

      providers: [
        DrawingsResolverService,
        { provide: DrawingsFacade, useFactory: () => drawingsFacade },
        { provide: Router, useFactory: () => router },
        provideMockActions(() => actions$)
      ]
    });

    subject = TestBed.get(DrawingsResolverService);
  });

  it('should be created', () => {
    expect(subject).toBeTruthy();
  });

  it('should load all drawings', () => {

    const drawingsFacade = TestBed.get(DrawingsFacade);
    const loadAllScalesSpy = spyOn(drawingsFacade, 'loadAllScales');
    const router = TestBed.get(Router);
    spyOn(router, 'getCurrentNavigation').and.returnValue({});

    const route: ActivatedRouteSnapshot = <any>{};

    subject.resolve(route, <any>{});
    expect(loadAllScalesSpy).toHaveBeenCalled();

  });

  it('should load all scales', () => {

    const drawingsFacade = TestBed.get(DrawingsFacade);
    const loadAllSpy = spyOn(drawingsFacade, 'loadAll');
    const router = TestBed.get(Router);
    spyOn(router, 'getCurrentNavigation').and.returnValue({});

    const route: ActivatedRouteSnapshot = <any>{};

    subject.resolve(route, <any>{});
    expect(loadAllSpy).toHaveBeenCalled();

  });

  it('should redirect to graphical take-off when physical drawings exist', fakeAsync(() => {

    const router = TestBed.get(Router);
    const navigateSpy = spyOn(router, 'navigate')
    spyOn(router, 'getCurrentNavigation').and.returnValue({ extras: { state: { waitForResolver: true } } });

    const drawingsLoaded = new DrawingsLoaded([<any>'drawing']);
    const scalesLoaded = new DrawingScalesLoaded([<any>'drawing-scales']);
    actions$ = hot('(ab)', { a: drawingsLoaded, b: scalesLoaded });

    const drawingsFacade = TestBed.get(DrawingsFacade);
    spyOn(drawingsFacade, 'loadAll')
    spyOn(drawingsFacade, 'loadAllScales')
    spyOnProperty(drawingsFacade, 'loaded$').and.returnValue(hot('a', { a: true }));
    spyOnProperty(drawingsFacade, 'scalesLoaded$').and.returnValue(hot('a', { a: true }));
    spyOnProperty(drawingsFacade, 'allDrawings$').and.returnValue(hot('a', { a: [{ isDigitalDrawing: true }] }));

    const route: ActivatedRouteSnapshot = <any>{};

    const expected$ = hot('(a|)', { a: true });
    expect(subject.resolve(route, <any>{})).toBeObservable(expected$);

    expect(navigateSpy).toHaveBeenCalledWith(['takeoff']);

  }));

  it('should redirect to fullscreen takeoff when no physical drawings exist', () => {

    const router = TestBed.get(Router);
    const navigateSpy = spyOn(router, 'navigate');
    spyOn(router, 'getCurrentNavigation').and.returnValue({ extras: { state: { waitForResolver: true } } });

    const drawingsLoaded = new DrawingsLoaded([]);
    const scalesLoaded = new DrawingScalesLoaded([<any>'drawing-scales']);
    actions$ = hot('(ab)', { a: drawingsLoaded, b: scalesLoaded });

    const drawingsFacade = TestBed.get(DrawingsFacade);
    spyOn(drawingsFacade, 'loadAll');
    spyOnProperty(drawingsFacade, 'loaded$').and.returnValue(hot('a', { a: true }));
    spyOnProperty(drawingsFacade, 'scalesLoaded$').and.returnValue(hot('a', { a: true }));
    spyOnProperty(drawingsFacade, 'allDrawings$').and.returnValue(hot('a', { a: [ { isDigitalDrawing: false}] }));

    const route: ActivatedRouteSnapshot = <any>{};
    const expected$ = hot('(a|)', { a: true });

    expect(subject.resolve(route, <any>{})).toBeObservable(expected$);
    expect(navigateSpy).toHaveBeenCalledWith(['ticksheet']);
  });

  it('should NOT perform any redirects when the router state is blank', () => {

    const router = TestBed.get(Router);
    const navigateSpy = spyOn(router, 'navigate')
  
    spyOn(router, 'getCurrentNavigation').and.returnValue({ });

    const drawingsLoaded = new DrawingsLoaded([<any>'drawing']);
    const scalesLoaded = new DrawingScalesLoaded([<any>'drawing-scales']);
    actions$ = hot('(ab)', { a: drawingsLoaded, b: scalesLoaded });

    const drawingsFacade = TestBed.get(DrawingsFacade);
    spyOnProperty(drawingsFacade, 'loaded$').and.returnValue(hot('a', { a: true }));
    spyOnProperty(drawingsFacade, 'scalesLoaded$').and.returnValue(hot('a', { a: true }));
    spyOnProperty(drawingsFacade, 'allDrawings$').and.returnValue(hot('a', { a: [{ isDigitalDrawing: true }] }));

    const route: ActivatedRouteSnapshot = <any>{};

    const expected$ = hot('(a|)', { a: true });
    expect(subject.resolve(route, <any>{})).toBeObservable(expected$);

    expect(navigateSpy).not.toHaveBeenCalled();
  });

  it('should NOT perform any redirects when the router state has specified not to wait for the resolver', () => {

    const router = TestBed.get(Router);
    const navigateSpy = spyOn(router, 'navigate')
  
    spyOn(router, 'getCurrentNavigation').and.returnValue({ extras: { state: { waitForResolver: false } } });

    const drawingsLoaded = new DrawingsLoaded([<any>'drawing']);
    const scalesLoaded = new DrawingScalesLoaded([<any>'drawing-scales']);
    actions$ = hot('(ab)', { a: drawingsLoaded, b: scalesLoaded });

    const drawingsFacade = TestBed.get(DrawingsFacade);
    spyOnProperty(drawingsFacade, 'loaded$').and.returnValue(hot('a', { a: true }));
    spyOnProperty(drawingsFacade, 'scalesLoaded$').and.returnValue(hot('a', { a: true }));
    spyOnProperty(drawingsFacade, 'allDrawings$').and.returnValue(hot('a', { a: [] }));

    const route: ActivatedRouteSnapshot = <any>{};

    expect(navigateSpy).not.toHaveBeenCalled();
  });

  it('should NOT perform any redirects when there is an error loading drawings ', () => {

    const drawingsError = new DrawingsLoadError(Error('error'));
    actions$ = hot('a', { a: drawingsError });

    const router = TestBed.get(Router);
    const navigateSpy = spyOn(router, 'navigate')
    spyOn(router, 'getCurrentNavigation').and.returnValue({ extras: { state: { waitForResolver: true } } });

    const drawingsFacade = TestBed.get(DrawingsFacade);
    spyOn(drawingsFacade, 'loadAll')
    spyOnProperty(drawingsFacade, 'allDrawings$').and.returnValue(hot('a', { a: [] }));
    spyOnProperty(drawingsFacade, 'scalesLoaded$').and.returnValue(hot('a', { a: true }));

    const route: ActivatedRouteSnapshot = <any>{};
    const expected$ = hot('#', null, drawingsError);
    expect(subject.resolve(route, <any>{})).toBeObservable(expected$);
    expect(navigateSpy).not.toHaveBeenCalled();
  });

  it('should wait until drawings data is available before resolving when the router state has flagged to wait', () => {

    const router = TestBed.get(Router);
    spyOn(router, 'navigate');
    spyOn(router, 'getCurrentNavigation').and.returnValue({ extras: { state: { waitForResolver: true } } });

    const drawingsLoaded = new DrawingsLoaded([<any>'drawing']);
    const scalesLoaded = new DrawingScalesLoaded([<any>'drawing-scales']);
    actions$ = hot('(ab)', { a: drawingsLoaded, b: scalesLoaded }); // emit frame 0 of the stream

    const drawingsFacade = TestBed.get(DrawingsFacade);
    spyOn(drawingsFacade, 'loadAll');

    spyOnProperty(drawingsFacade, 'loaded$').and.returnValue(hot('--a--b', { a: false, b: true })); // emit frame 20 and 50
    spyOnProperty(drawingsFacade, 'scalesLoaded$').and.returnValue(hot('a', { a: true })); // emit frame 50
    spyOnProperty(drawingsFacade, 'allDrawings$').and.callFake(() => {
      return hot('------d', { d: ['drawing'] }) // emit frame 60
    });

    const route: ActivatedRouteSnapshot = <any>{};

    const expected$ = hot('------(e|)', { e: true });  // only output should be true at frame 60 based on the composition of the stream (emits at the same time as drawings)

    expect(subject.resolve(route, <any>{})).toBeObservable(expected$);

  });
});
