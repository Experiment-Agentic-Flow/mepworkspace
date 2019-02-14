import { TestBed } from '@angular/core/testing';
import { PipingItemsResolverService } from './piping-items-resolver.service';
import { SummaryFacade, PipingItemsLoaded, PipingItemsLoadError } from '@hcworkspace/summary';
import { provideMockActions } from '@ngrx/effects/testing';
import { hot, getTestScheduler, cold } from 'jasmine-marbles';
import { Observable, of, throwError, empty } from 'rxjs';
import { Store } from '@ngrx/store';
import { AppBusy } from '../+state/app.actions';

describe('Piping Items Resolver Service', () => {

  let subject: PipingItemsResolverService;
  let actions$: Observable<any> = <any>{ };

  beforeEach(() => {

    const summaryFacade: SummaryFacade = <any>{ loadPipingItems() { }, get pipingItemsLoaded$() { return; }  };
    const storeStub = {
      dispatch() {}
    }

    TestBed.configureTestingModule({
      
      providers: [
        PipingItemsResolverService,
        { provide: SummaryFacade, useFactory: () => summaryFacade },
        { provide: Store, useFactory: () => storeStub },
        provideMockActions(() => actions$)
      ]
    });

    subject = TestBed.get(PipingItemsResolverService);
  });

  it('should be created', () => {
    
    expect(subject).toBeTruthy();
  });


  it('should toggle the app busy state when retreiving data was successful', (done)=> {
    const storeStub = TestBed.get(Store);
    const dispatchSpy = spyOn(storeStub, 'dispatch');
    
    const summaryFacade = TestBed.get(SummaryFacade);
    spyOn(summaryFacade, 'loadPipingItems').and.callThrough();
    spyOnProperty(summaryFacade, 'pipingItemsLoaded$').and.returnValue(cold('a', { a: true }));

    actions$ = hot('a', { a: new PipingItemsLoaded([]) });
   
    subject.resolve(<any>{}, <any>{}).subscribe();
    getTestScheduler().flush();

    // Asserting
    expect(dispatchSpy.calls.argsFor(0)[0]).toEqual(new AppBusy(true));
    expect(dispatchSpy.calls.argsFor(1)[0]).toEqual(new AppBusy(false));
    done();
  });


  it('should toggle the app busy state when retreiving data was NOT successful', (done)=>{
    const storeStub = TestBed.get(Store);
    const dispatchSpy = spyOn(storeStub, 'dispatch');
    
    const summaryFacade = TestBed.get(SummaryFacade);
    spyOn(summaryFacade, 'loadPipingItems').and.callThrough();
    
    spyOnProperty(summaryFacade, 'pipingItemsLoaded$').and.returnValue(hot('-'));

    actions$ = hot('a', { a: new PipingItemsLoadError('error') });
    
    subject.resolve(<any>{}, <any>{}).subscribe(null, ()=>{});

    getTestScheduler().flush();

    expect(dispatchSpy.calls.argsFor(0)[0]).toEqual(new AppBusy(true));
    expect(dispatchSpy.calls.argsFor(1)[0]).toEqual(new AppBusy(false));
    done();
  });

  it('should load the piping items',()=>{

    const summaryFacade = TestBed.get(SummaryFacade);
    const summaryFacadeSpy = spyOn(summaryFacade, 'loadPipingItems').and.callFake(() => { });

    const pipingItemsLoaded = new PipingItemsLoaded([]);
    actions$ = hot('a', { a: pipingItemsLoaded });

    spyOnProperty(summaryFacade, 'pipingItemsLoaded$').and.returnValue(hot('-bc', { b: false, c: true }));
    
    const expected$ = hot('--(d|))', { d: true });

    expect(subject.resolve(<any>{}, <any>{})).toBeObservable(expected$);
    expect(summaryFacadeSpy).toHaveBeenCalled();
  
  });

  it('should emit an error if there is an error loading piping items', () => {

    const summaryFacade = TestBed.get(SummaryFacade);
    const summaryFacadeSpy = spyOn(summaryFacade, 'loadPipingItems').and.callFake(() => { });

    const pipingItemsLoadError = new PipingItemsLoadError(Error('error'));
    actions$ = hot('a', { a: pipingItemsLoadError });

    spyOnProperty(summaryFacade, 'pipingItemsLoaded$').and.returnValue(hot('-bc', { b: false, c: true }));
    
    const expected$ = hot('#',null,pipingItemsLoadError);

    expect(subject.resolve(<any>{}, <any>{})).toBeObservable(expected$);
    expect(summaryFacadeSpy).toHaveBeenCalled();

  });
  
});