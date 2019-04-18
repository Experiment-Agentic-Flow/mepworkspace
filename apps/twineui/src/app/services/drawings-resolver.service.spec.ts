import { TestBed, flushMicrotasks, fakeAsync } from '@angular/core/testing';

import { DrawingsResolverService } from './drawings-resolver.service';
import { ActivatedRouteSnapshot, Router } from '@angular/router';
import { Observable } from 'rxjs';
import { hot, cold, getTestScheduler } from 'jasmine-marbles';
import { DrawingsFacade, DrawingsLoaded, DrawingsLoadError, DrawingScalesLoaded } from '@hcworkspace/drawings';
import { provideMockActions } from '@ngrx/effects/testing';
import { Store } from '@ngrx/store';
import { AppBusy } from '../+state/app.actions';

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
    const storeStub = {
      dispatch() { }
    }

    TestBed.configureTestingModule({

      providers: [
        DrawingsResolverService,
        { provide: DrawingsFacade, useFactory: () => drawingsFacade },
        { provide: Router, useFactory: () => router },
        { provide: Store, useFactory: () => storeStub },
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

  it('should NOT redirect to take-off if the incoming request did not come from the estimates view component', () => {

    const drawingsFacade = TestBed.get(DrawingsFacade);
    spyOn(drawingsFacade, 'loadAll');
    const router = TestBed.get(Router);
    const navigateSpy = spyOn(router, 'navigate')
    spyOn(router, 'getCurrentNavigation').and.returnValue({});

    const route: ActivatedRouteSnapshot = <any>{};

    subject.resolve(route, <any>{});
    expect(navigateSpy).not.toHaveBeenCalled();
  });

  it('should redirect to take-off if there are any drawings when the incoming request came from the estimates view component', fakeAsync(() => {

    const router = TestBed.get(Router);
    const navigateSpy = spyOn(router, 'navigate')
    spyOn(router, 'getCurrentNavigation').and.returnValue({ extras: { state: { from: 'estimates' } } });


    const drawingsLoaded = new DrawingsLoaded([<any>'drawing']);
    const scalesLoaded = new DrawingScalesLoaded([<any>'drawing-scales']);
    actions$ = hot('(ab)', { a: drawingsLoaded, b: scalesLoaded });

    const drawingsFacade = TestBed.get(DrawingsFacade);
    spyOn(drawingsFacade, 'loadAll')
    spyOn(drawingsFacade, 'loadAllScales')
    spyOnProperty(drawingsFacade, 'loaded$').and.returnValue(hot('a', { a: true }));
    spyOnProperty(drawingsFacade, 'scalesLoaded$').and.returnValue(hot('a', { a: true }));
    spyOnProperty(drawingsFacade, 'allDrawings$').and.returnValue(hot('a', { a: ['drawing'] }));

    const route: ActivatedRouteSnapshot = <any>{};

    const expected$ = hot('(a|)', { a: true });
    expect(subject.resolve(route, <any>{})).toBeObservable(expected$);

    expect(navigateSpy).toHaveBeenCalledWith(['takeoff']);

  }));

  it('should NOT redirect to take-off if there are no drawings when the incoming request came from the estimates view component', () => {

    const router = TestBed.get(Router);
    const navigateSpy = spyOn(router, 'navigate');
    spyOn(router, 'getCurrentNavigation').and.returnValue({ extras: { state: { from: 'estimates' } } });

    const drawingsLoaded = new DrawingsLoaded([]);
    const scalesLoaded = new DrawingScalesLoaded([<any>'drawing-scales']);
    actions$ = hot('(ab)', { a: drawingsLoaded, b: scalesLoaded });

    const drawingsFacade = TestBed.get(DrawingsFacade);
    spyOn(drawingsFacade, 'loadAll');
    spyOnProperty(drawingsFacade, 'loaded$').and.returnValue(hot('a', { a: true }));
    spyOnProperty(drawingsFacade, 'scalesLoaded$').and.returnValue(hot('a', { a: true }));
    spyOnProperty(drawingsFacade, 'allDrawings$').and.returnValue(hot('a', { a: [] }));

    const route: ActivatedRouteSnapshot = <any>{};
    const expected$ = hot('(a|)', { a: true });

    expect(subject.resolve(route, <any>{})).toBeObservable(expected$);
    expect(navigateSpy).not.toHaveBeenCalled();
  });

  it('should NOT redirect to take-off if there is an error loading drawings when the incoming request came from the estimates view component', () => {

    const drawingsError = new DrawingsLoadError(Error('error'));
    actions$ = hot('a', { a: drawingsError });

    const router = TestBed.get(Router);
    const navigateSpy = spyOn(router, 'navigate')
    spyOn(router, 'getCurrentNavigation').and.returnValue({ extras: { state: { from: 'estimates' } } });

    const drawingsFacade = TestBed.get(DrawingsFacade);
    spyOn(drawingsFacade, 'loadAll')
    spyOnProperty(drawingsFacade, 'allDrawings$').and.returnValue(hot('a', { a: [] }));
    spyOnProperty(drawingsFacade, 'scalesLoaded$').and.returnValue(hot('a', { a: true }));

    const route: ActivatedRouteSnapshot = <any>{};
    const expected$ = hot('#', null, drawingsError);
    
    expect(subject.resolve(route, <any>{})).toBeObservable(expected$);
    expect(navigateSpy).not.toHaveBeenCalled();
  });


  it('should wait until drawings data is available before resolving', () => {

    const router = TestBed.get(Router);
    spyOn(router, 'navigate');
    spyOn(router, 'getCurrentNavigation').and.returnValue({ extras: { state: { from: 'estimates' } } });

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

  it('should toggle the app busy state when fetching data was successful', (done) => {
    // Arrange
    const storeStub = TestBed.get(Store);
    const dispatchSpy = spyOn(storeStub, 'dispatch');

    const router = TestBed.get(Router);
    spyOn(router, 'navigate');
    spyOn(router, 'getCurrentNavigation').and.returnValue({ extras: { state: { from: 'estimates' } } });

    const drawingsLoaded = new DrawingsLoaded([]);
    const scalesLoaded = new DrawingScalesLoaded([<any>'drawing-scales']);
    actions$ = hot('(ab)', { a: drawingsLoaded, b: scalesLoaded });

    const drawingsFacade = TestBed.get(DrawingsFacade);
    spyOnProperty(drawingsFacade, 'loaded$').and.returnValue(hot('-a', { a: true }));
    spyOnProperty(drawingsFacade, 'scalesLoaded$').and.returnValue(hot('-a', { a: true }));
    spyOnProperty(drawingsFacade, 'allDrawings$').and.returnValue(hot('-a', { a: [] }));

    // Act
    const expected$ = hot('-(e|)', { e: true });
    expect(subject.resolve(<any>{}, <any>{})).toBeObservable(expected$);

    // Assert
    expect(dispatchSpy.calls.argsFor(0)[0]).toEqual(new AppBusy(true));
    expect(dispatchSpy.calls.argsFor(1)[0]).toEqual(new AppBusy(false));
    done();
  });

  it('should toggle the app busy state when fetching data was NOT successful', (done) => {
    const storeStub = TestBed.get(Store);
    const dispatchSpy = spyOn(storeStub, 'dispatch');

    const router = TestBed.get(Router);
    spyOn(router, 'navigate');
    spyOn(router, 'getCurrentNavigation').and.returnValue({ extras: { state: { from: 'estimates' } } });

    const drawingsFacade = TestBed.get(DrawingsFacade);
    spyOnProperty(drawingsFacade, 'loaded$').and.returnValue(hot('-'));

    actions$ = hot('a', { a: new DrawingsLoadError('error') });

    subject.resolve(<any>{}, <any>{}).subscribe(null, () => { });

    getTestScheduler().flush();

    expect(dispatchSpy.calls.argsFor(0)[0]).toEqual(new AppBusy(true));
    expect(dispatchSpy.calls.argsFor(1)[0]).toEqual(new AppBusy(false));
    done();
  });
});
