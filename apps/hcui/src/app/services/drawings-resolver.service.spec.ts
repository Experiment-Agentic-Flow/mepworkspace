import { TestBed } from '@angular/core/testing';

import { DrawingsResolverService } from './drawings-resolver.service';
import { ActivatedRouteSnapshot, Router } from '@angular/router';
import { Observable } from 'rxjs';
import { hot, cold, getTestScheduler } from 'jasmine-marbles';
import { DrawingsFacade, DrawingsLoaded, DrawingsLoadError } from '@hcworkspace/drawings';
import { provideMockActions } from '@ngrx/effects/testing';
import { Store } from '@ngrx/store';
import { AppBusy } from '../+state/app.actions';

describe('DrawingsResolverService', () => {

  let subject: DrawingsResolverService;
  let actions$: Observable<any> = <any>{};
  
  beforeEach(() => {

    const drawingsFacade: DrawingsFacade = <any>{ loadAll() { }, get allDrawings$() { return; }, get loaded$() { return;  } };
    const router: Router = <any>{ navigate() { }, getCurrentNavigation() { } };
    const storeStub = {
      dispatch() {}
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
    const drawingsFacadeSpy = spyOn(drawingsFacade, 'loadAll').and.callFake(() => { });
    const router = TestBed.get(Router);
    spyOn(router, 'getCurrentNavigation').and.returnValue({});

    const route: ActivatedRouteSnapshot = <any>{};
    
    subject.resolve(route, <any>{});
    expect(drawingsFacadeSpy).toHaveBeenCalled();

  });

  it('should NOT redirect to take-off if the incoming request did not come from the estimates view component', () => {

    const drawingsFacade = TestBed.get(DrawingsFacade);
    spyOn(drawingsFacade, 'loadAll').and.callFake(() => { });
    const router = TestBed.get(Router);
    const routerSpy = spyOn(router, 'navigate').and.callFake(() => { });
    spyOn(router, 'getCurrentNavigation').and.returnValue({});

    const route: ActivatedRouteSnapshot = <any>{};
    
    subject.resolve(route, <any>{});
    expect(routerSpy).not.toHaveBeenCalled();
  });

  
  it('should redirect to take-off if there are any drawings when the incoming request came from the estimates view component', () => {

    const router = TestBed.get(Router);
    const routerSpy = spyOn(router, 'navigate').and.callFake(() => { });
    spyOn(router, 'getCurrentNavigation').and.returnValue({ extras: { state: { from: 'estimates' } }});

    const drawingsLoaded = new DrawingsLoaded([<any>'drawing']);
    actions$ = hot('a', { a: drawingsLoaded });

    const drawingsFacade = TestBed.get(DrawingsFacade);

    spyOn(drawingsFacade, 'loadAll').and.callFake(() => { });

    spyOnProperty(drawingsFacade, 'loaded$').and.returnValue(hot('b', { b: true}));
    spyOnProperty(drawingsFacade, 'allDrawings$').and.returnValue(hot('c', { c: ['drawing'] }));

    const route: ActivatedRouteSnapshot = <any>{};

    const expected$ = hot('(d|)', { d: true });
    
    expect(subject.resolve(route, <any>{})).toBeObservable(expected$);
    
    expect(routerSpy).toHaveBeenCalledWith(['takeoff']);

  });
  
  it('should NOT redirect to take-off if there are no drawings when the incoming request came from the estimates view component', () => {

    const router = TestBed.get(Router);
    const routerSpy = spyOn(router, 'navigate').and.callFake(() => { });
    spyOn(router, 'getCurrentNavigation').and.returnValue({ extras: { state: { from: 'estimates' } }});

    const drawingsLoaded = new DrawingsLoaded([]);
    actions$ = hot('a', { a: drawingsLoaded });

    const drawingsFacade = TestBed.get(DrawingsFacade);
    spyOn(drawingsFacade, 'loadAll').and.callFake(() => { });
    spyOnProperty(drawingsFacade, 'loaded$').and.returnValue(hot('b',  { b: true }));
    spyOnProperty(drawingsFacade, 'allDrawings$').and.returnValue(hot('c', { c:[] } ));
    
    const route: ActivatedRouteSnapshot = <any>{};

    const expected$ = hot('(d|)', {  d: true });
    
     expect(subject.resolve(route, <any>{})).toBeObservable(expected$);
     expect(routerSpy).not.toHaveBeenCalled();
  });

  it('should NOT redirect if there is an error loading drawings when the incoming request came from the estimates view component', () => {

    const drawingsError = new DrawingsLoadError(Error('error'));
    actions$ = hot('a', { a: drawingsError });

    const router = TestBed.get(Router);
    const routerSpy = spyOn(router, 'navigate').and.callFake(() => { });
    spyOn(router, 'getCurrentNavigation').and.returnValue({ extras: { state: { from: 'estimates' } }});

    const drawingsFacade = TestBed.get(DrawingsFacade);
    spyOn(drawingsFacade, 'loadAll').and.callFake(() => { });
    spyOnProperty(drawingsFacade, 'allDrawings$').and.returnValue(hot('b', { b:[] }));

    const route: ActivatedRouteSnapshot = <any>{};

    const expected$ = hot('#', null , drawingsError);
    
    expect(subject.resolve(route, <any>{})).toBeObservable(expected$);
    expect(routerSpy).not.toHaveBeenCalled();
  });

  it('should wait until drawings are available before resolving', () => {

    const router = TestBed.get(Router);
    spyOn(router, 'navigate').and.callFake(() => { });
    spyOn(router, 'getCurrentNavigation').and.returnValue({ extras: { state: { from: 'estimates' } }});

    const drawingsLoaded = new DrawingsLoaded([<any>'drawing']);
    actions$ = hot('a', { a: drawingsLoaded }) // frame 0 of the stream

    const drawingsFacade = TestBed.get(DrawingsFacade);
    spyOn(drawingsFacade, 'loadAll').and.callFake(() => { });
        
    // frame 0 is where a is emitted - then at frame 10 we have a delay then emit loaded=false at frame 20  - delay at 30 and 40
    // emit loaded= true at 50
    spyOnProperty(drawingsFacade, 'loaded$').and.returnValue(hot('--b--c', { b: false, c: true }));
    
    spyOnProperty(drawingsFacade, 'allDrawings$').and.callFake(() => {
      return hot('------d', { d: ['drawing'] }) // delay at frame 50 then frome 60 emit drawings
    });

    const route: ActivatedRouteSnapshot = <any>{};

    const expected$ = hot('------(e|)', { e: true });  // only output should be true at frame 60 based on the composition of the stream (emits at the same time as drawings)
    
    expect(subject.resolve(route, <any>{})).toBeObservable(expected$);

  });

  it('should toggle the app busy state when fetching data was successful', (done)=> {
    const storeStub = TestBed.get(Store);
    const dispatchSpy = spyOn(storeStub, 'dispatch');
    
    const router = TestBed.get(Router);
    spyOn(router, 'navigate').and.callFake(() => { });
    spyOn(router, 'getCurrentNavigation').and.returnValue({ extras: { state: { from: 'estimates' } } });
    
    const drawingsFacade = TestBed.get(DrawingsFacade);
    spyOn(drawingsFacade, 'loadAll').and.callThrough();
    spyOnProperty(drawingsFacade, 'loaded$').and.returnValue(cold('a', { a: true }));
    spyOnProperty(drawingsFacade, 'allDrawings$').and.returnValue(cold('a', { a:[] } ));

    actions$ = hot('a', { a: new DrawingsLoaded([]) });
   
    subject.resolve(<any>{}, <any>{}).subscribe();

    getTestScheduler().flush();
    expect(dispatchSpy.calls.argsFor(0)[0]).toEqual(new AppBusy(true));
    expect(dispatchSpy.calls.argsFor(1)[0]).toEqual(new AppBusy(false));
    done();
  });

  it('should toggle the app busy state when fetching data was NOT successful', (done)=> {
    const storeStub = TestBed.get(Store);
    const dispatchSpy = spyOn(storeStub, 'dispatch');
    
    const router = TestBed.get(Router);
    spyOn(router, 'navigate').and.callFake(() => { });
    spyOn(router, 'getCurrentNavigation').and.returnValue({ extras: { state: { from: 'estimates' } } });

    const drawingsFacade = TestBed.get(DrawingsFacade);
    spyOn(drawingsFacade, 'loadAll').and.callThrough();
    spyOnProperty(drawingsFacade, 'loaded$').and.returnValue(hot('-'));

    actions$ = hot('a', { a: new DrawingsLoadError('error') });
    
    subject.resolve(<any>{}, <any>{}).subscribe(null, ()=>{});

    getTestScheduler().flush();

    expect(dispatchSpy.calls.argsFor(0)[0]).toEqual(new AppBusy(true));
    expect(dispatchSpy.calls.argsFor(1)[0]).toEqual(new AppBusy(false));
    done();
  });
});
