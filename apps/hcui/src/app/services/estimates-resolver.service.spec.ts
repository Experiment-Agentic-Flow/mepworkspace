
import { TestBed } from '@angular/core/testing';
import { EstimatesResolverService } from './estimates-resolver.service';
import { EstimatesFacade, EstimatesLoaded, EstimatesLoadError } from '@hcworkspace/persist';
import { provideMockActions } from '@ngrx/effects/testing';
import { hot, getTestScheduler, cold } from 'jasmine-marbles';
import { Observable, of, throwError, empty } from 'rxjs';
import { Store } from '@ngrx/store';
import { AppBusy } from '../+state/app.actions';

describe('Estimates Resolver Service', () => {

  let subject: EstimatesResolverService;
  let actions$: Observable<any> = <any>{ };

  beforeEach(() => {

    const estimatesFacade: EstimatesFacade = <any>{ loadAll() { }, get loaded$() { return; }  };
    const storeStub = {
      dispatch() {}
    }

    TestBed.configureTestingModule({
      
      providers: [
        EstimatesResolverService,
        { provide: EstimatesFacade, useFactory: () => estimatesFacade },
        { provide: Store, useFactory: () => storeStub },
        provideMockActions(() => actions$)
      ]
    });

    subject = TestBed.get(EstimatesResolverService);
  });

  it('should be created', () => {
    
    expect(subject).toBeTruthy();
  });

  it('should toggle the app busy state when retreiving data was successful', (done)=>{
    const storeStub = TestBed.get(Store);
    const dispatchSpy = spyOn(storeStub, 'dispatch');
    
    const estimatesFacade = TestBed.get(EstimatesFacade);
    spyOn(estimatesFacade, 'loadAll').and.callThrough();
    spyOnProperty(estimatesFacade, 'loaded$').and.returnValue(cold('a', { a: true }));

    actions$ = hot('a', { a: new EstimatesLoaded([]) });
   
    subject.resolve(<any>{}, <any>{}).subscribe(() =>{
      expect(dispatchSpy.calls.argsFor(0)[0]).toEqual(new AppBusy(true));
      expect(dispatchSpy.calls.argsFor(1)[0]).toEqual(new AppBusy(false));
      done();
    });
    getTestScheduler().flush();
  });

  it('should toggle the app busy state when retreiving data was NOT successful', (done)=>{
    const storeStub = TestBed.get(Store);
    const dispatchSpy = spyOn(storeStub, 'dispatch');
    
    const estimatesFacade = TestBed.get(EstimatesFacade);
    spyOn(estimatesFacade, 'loadAll').and.callThrough();
    
    spyOnProperty(estimatesFacade, 'loaded$').and.returnValue(hot('-'));

    actions$ = hot('a', { a: new EstimatesLoadError('error') });
    subject.resolve(<any>{}, <any>{}).subscribe(() => { console.log("subs") }, () => {
      expect(dispatchSpy.calls.argsFor(0)[0]).toEqual(new AppBusy(true));
      expect(dispatchSpy.calls.argsFor(1)[0]).toEqual(new AppBusy(false));
      done();
    })

    getTestScheduler().flush();
  });

  it('should load the list of estimates',()=>{

    const estimatesFacade = TestBed.get(EstimatesFacade);
    const estimatesFacadeSpy = spyOn(estimatesFacade, 'loadAll').and.callFake(() => { });

    const estimatesLoaded = new EstimatesLoaded([]);
    actions$ = hot('a', { a: estimatesLoaded });

    spyOnProperty(estimatesFacade, 'loaded$').and.returnValue(hot('-bc', { b: false, c: true }));
    
    const expected$ = hot('--(d|))', { d: true });

    expect(subject.resolve(<any>{}, <any>{})).toBeObservable(expected$);
    expect(estimatesFacadeSpy).toHaveBeenCalled();
  
  });

  it('should emit an error if there is an error loading estimates', () => {

    const estimatesFacade = TestBed.get(EstimatesFacade);
    const estimatesFacadeSpy = spyOn(estimatesFacade, 'loadAll').and.callFake(() => { });

    const estimatesLoadError = new EstimatesLoadError(Error('error'));
    actions$ = hot('a', { a: estimatesLoadError });

    spyOnProperty(estimatesFacade, 'loaded$').and.returnValue(hot('-bc', { b: false, c: true }));
    
    const expected$ = hot('#',null,estimatesLoadError);

    expect(subject.resolve(<any>{}, <any>{})).toBeObservable(expected$);
    expect(estimatesFacadeSpy).toHaveBeenCalled();

  });
  
});