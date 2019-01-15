import { TestBed, inject } from '@angular/core/testing';

import { DrawingsResolverService } from './drawings-resolver.service';
import { ActivatedRouteSnapshot, Router } from '@angular/router';
import { of, Observable, EMPTY } from 'rxjs';
import { hot, cold, getTestScheduler } from 'jasmine-marbles';
import { DrawingsFacade, DrawingsLoaded, DrawingsLoadError } from '@hcworkspace/drawings';
import { provideMockActions } from '@ngrx/effects/testing';

describe('DrawingsResolverService', () => {

  let subject: DrawingsResolverService;
  let actions$: Observable<any> = <any>{};
  
  beforeEach(() => {

    const drawingsFacade: DrawingsFacade = <any>{ loadAll() { }, get allDrawings$() { return of({}) }, get loaded$() { return of(false) } };
    const router: Router = <any>{ navigate() { } };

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

  it('should be created', inject([DrawingsResolverService], (service: DrawingsResolverService) => {
    expect(service).toBeTruthy();
  }));

  it('should load all drawings', () => {

    const drawingsFacade = TestBed.get(DrawingsFacade);
    const drawingsFacadeSpy = spyOn(drawingsFacade, 'loadAll').and.callFake(() => { });
    const route: ActivatedRouteSnapshot = <any>{
      fragment: ''
    };
    
    subject.resolve(route, <any>{});
    expect(drawingsFacadeSpy).toHaveBeenCalled();

  });

  it('should NOT redirect to take-off if the incoming request did not come from the estimates view component', () => {

    const drawingsFacade = TestBed.get(DrawingsFacade);
    spyOn(drawingsFacade, 'loadAll').and.callFake(() => { });
    const router = TestBed.get(Router);
    const routerSpy = spyOn(router, 'navigate').and.callFake(() => { });
    const route: ActivatedRouteSnapshot = <any>{
      fragment: ''
    };
    
    subject.resolve(route, <any>{});
    expect(routerSpy).not.toHaveBeenCalled();
  });

  it('should redirect to take-off if there are any drawings when the incoming request came from the estimates view component', () => {
    
    const drawingsFacade = TestBed.get(DrawingsFacade);
    spyOn(drawingsFacade, 'loadAll').and.callFake(() => { });
    spyOnProperty(drawingsFacade, 'allDrawings$').and.returnValue(cold('a', { a: ['drawing'] }));
    spyOnProperty(drawingsFacade, 'loaded$').and.returnValue(of(true));

    const router = TestBed.get(Router);
    const routerSpy = spyOn(router, 'navigate').and.callFake(() => { });
    const route: ActivatedRouteSnapshot = <any>{
      fragment: '_'
    };

    const drawingsLoaded = new DrawingsLoaded([<any>'drawing']);
    actions$ = hot('a', { a: drawingsLoaded });
    const expected$ = cold('(b|)', { b: true });
    
    expect(subject.resolve(route, <any>{})).toBeObservable(expected$);
    expect(routerSpy).toHaveBeenCalledWith(['takeoff']);

  });

  fit('should only select drawings from state once the loaded value from state is set to true', () => {

    const drawingsFacade = TestBed.get(DrawingsFacade);
    spyOn(drawingsFacade, 'loadAll').and.callFake(() => { });
    spyOnProperty(drawingsFacade, 'loaded$').and.returnValue(of(false));
    const drawingsFacadeSpy = spyOnProperty(drawingsFacade, 'allDrawings$').and.callThrough();/*Fake(() => {
      debugger;
      console.log('all drawings');
      return of(['drawing']);
      //return (cold('a', { a: ['drawing'] }))
    });*/

    const router = TestBed.get(Router);
    spyOn(router, 'navigate').and.callFake(() => { });
    const route: ActivatedRouteSnapshot = <any>{
      fragment: '_'
    };

    const drawingsLoaded = new DrawingsLoaded([<any>'drawing']);
    actions$ = hot('a', { a: drawingsLoaded });
    const expected$ = cold('-'); // observable does not emit and does not complete
    //subject.resolve(route, <any>{}).subscribe(value=>console.log('next: '+ JSON.stringify(value)));
    //getTestScheduler().flush();
    expect(subject.resolve(route, <any>{})).toBeObservable(expected$);

    
    expect(drawingsFacadeSpy).not.toHaveBeenCalled();
    
  });

  it('should NOT redirect to take-off if there are no drawings when the incoming request came from the estimates view component', () => {
    
    const drawingsFacade = TestBed.get(DrawingsFacade);
    spyOn(drawingsFacade, 'loadAll').and.callFake(() => { });
    spyOnProperty(drawingsFacade, 'allDrawings$').and.returnValue(cold('a',{a:[]}));
    spyOnProperty(drawingsFacade, 'loaded$').and.returnValue(of(true));

    const router = TestBed.get(Router);
    const routerSpy = spyOn(router, 'navigate').and.callFake(() => { });
    const route: ActivatedRouteSnapshot = <any>{
      fragment: '_'
    };

    const drawingsLoaded = new DrawingsLoaded([]);
    actions$ = hot('a', { a: drawingsLoaded });
    const expected$ = cold('(b|)', {  b: true });
    
     expect(subject.resolve(route, <any>{})).toBeObservable(expected$);
     expect(routerSpy).not.toHaveBeenCalled();
  });

  it('should NOT redirect if there is an error loading drawings when the incoming request came from the estimates view component', () => {

    const drawingsFacade = TestBed.get(DrawingsFacade);
    spyOn(drawingsFacade, 'loadAll').and.callFake(() => { });
    spyOnProperty(drawingsFacade, 'allDrawings$').and.returnValue(cold('a',{a:[]}));

    const router = TestBed.get(Router);
    const routerSpy = spyOn(router, 'navigate').and.callFake(() => { });
    const route: ActivatedRouteSnapshot = <any>{
      fragment: '_'
    };

    const drawingsError = new DrawingsLoadError(Error('error'));
    actions$ = hot('a', { a: drawingsError });
    const expected$ = cold('#', null , drawingsError);
    
    expect(subject.resolve(route, <any>{})).toBeObservable(expected$);
    expect(routerSpy).not.toHaveBeenCalled();
  });

});
