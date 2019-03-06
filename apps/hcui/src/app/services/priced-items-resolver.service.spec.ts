import { TestBed } from '@angular/core/testing';
import { PricedItemsResolverService } from './priced-items-resolver.service';
import { SummaryFacade, PricedItemsLoaded, PricedItemsLoadError } from '@hcworkspace/summary';
import { provideMockActions } from '@ngrx/effects/testing';
import { hot, getTestScheduler, cold } from 'jasmine-marbles';
import { Observable, of, throwError, empty } from 'rxjs';
import { Store } from '@ngrx/store';
import { AppBusy } from '../+state/app.actions';

describe('Priced Items Resolver Service', () => {

  let subject: PricedItemsResolverService;
  let actions$: Observable<any> = <any>{ };

  beforeEach(() => {

    const summaryFacade: SummaryFacade = <any>{ loadPricedItems() { }, get pricedItemsLoaded$() { return; }  };
    const storeStub = {
      dispatch() {}
    }

    TestBed.configureTestingModule({
      
      providers: [
        PricedItemsResolverService,
        { provide: SummaryFacade, useFactory: () => summaryFacade },
        { provide: Store, useFactory: () => storeStub },
        provideMockActions(() => actions$)
      ]
    });

    subject = TestBed.get(PricedItemsResolverService);
  });

  it('should be created', () => {
    
    expect(subject).toBeTruthy();
  });


  it('should toggle the app busy state when retreiving data was successful', (done)=> {
    const storeStub = TestBed.get(Store);
    const dispatchSpy = spyOn(storeStub, 'dispatch');
    
    const summaryFacade = TestBed.get(SummaryFacade);
    spyOn(summaryFacade, 'loadPricedItems').and.callThrough();
    spyOnProperty(summaryFacade, 'pricedItemsLoaded$').and.returnValue(cold('a', { a: true }));

    actions$ = hot('a', { a: new PricedItemsLoaded([]) });
   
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
    spyOn(summaryFacade, 'loadPricedItems').and.callThrough();
    
    spyOnProperty(summaryFacade, 'pricedItemsLoaded$').and.returnValue(hot('-'));

    actions$ = hot('a', { a: new PricedItemsLoadError('error') });
    
// tslint:disable-next-line: deprecation
    subject.resolve(<any>{}, <any>{}).subscribe(null, ()=>{});

    getTestScheduler().flush();

    expect(dispatchSpy.calls.argsFor(0)[0]).toEqual(new AppBusy(true));
    expect(dispatchSpy.calls.argsFor(1)[0]).toEqual(new AppBusy(false));
    done();
  });

  it('should load the priced items',()=>{

    const summaryFacade = TestBed.get(SummaryFacade);
    const summaryFacadeSpy = spyOn(summaryFacade, 'loadPricedItems').and.callFake(() => { });

    const pricedItemsLoaded = new PricedItemsLoaded([]);
    actions$ = hot('a', { a: pricedItemsLoaded });

    spyOnProperty(summaryFacade, 'pricedItemsLoaded$').and.returnValue(hot('-bc', { b: false, c: true }));
    
    const expected$ = hot('--(d|))', { d: true });

    expect(subject.resolve(<any>{}, <any>{})).toBeObservable(expected$);
    expect(summaryFacadeSpy).toHaveBeenCalled();
  
  });

  it('should emit an error if there is an error loading priced items', () => {

    const summaryFacade = TestBed.get(SummaryFacade);
    const summaryFacadeSpy = spyOn(summaryFacade, 'loadPricedItems').and.callFake(() => { });

    const pricedItemsLoadError = new PricedItemsLoadError(Error('error'));
    actions$ = hot('a', { a: pricedItemsLoadError });

    spyOnProperty(summaryFacade, 'pricedItemsLoaded$').and.returnValue(hot('-bc', { b: false, c: true }));
    
    const expected$ = hot('#',null,pricedItemsLoadError);

    expect(subject.resolve(<any>{}, <any>{})).toBeObservable(expected$);
    expect(summaryFacadeSpy).toHaveBeenCalled();

  });
  
});