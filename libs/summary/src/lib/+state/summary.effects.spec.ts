import { TestBed, async } from '@angular/core/testing';

import { Observable, of, throwError } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';

import { NxModule } from '@nrwl/nx';
import { DataPersistence } from '@nrwl/nx';
import { hot } from '@nrwl/nx/testing';

import { SummaryEffects } from './summary.effects';
import { LoadPricedItems, PricedItemsLoaded, PricedItemsLoadError } from './summary.actions';
import { SummaryService } from '../services/summary.service';
import { ToastService } from '@hcworkspace/toast';

describe('SummaryEffects', () => {
  let actions$: Observable<any>;
  

  beforeEach(() => {

    const summaryService: SummaryService = <any>{
      getPricedItems() { return of() }
    };
  
    const toastServiceStub = <any>{
      error(message:string) { }
    }

    TestBed.configureTestingModule({
      imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [
        SummaryEffects,

        { provide: SummaryService, useFactory: () => summaryService },
        { provide: ToastService, useFactory: () => toastServiceStub },
        DataPersistence,
        provideMockActions(() => actions$)]
    });

    
  });

  it('should dispatch a LoadPricedItems action and return an observable of priced items', () => {

    const summaryService = TestBed.get(SummaryService);
    const subject = TestBed.get(SummaryEffects);
    const pricedItems = ['priced item 1', 'priced items 2'];
    spyOn(summaryService, 'getPricedItems').and.returnValue(of(pricedItems));
    actions$ = hot('-a-|', { a: new LoadPricedItems() });

    expect(subject.loadPricedItems$).toBeObservable(hot('-a-|', { a: new PricedItemsLoaded(<any>pricedItems) }));
  });

  it('should handle errors by returning a priced items load error action and notify the user', () => {

    const summaryService = TestBed.get(SummaryService);
    const subject = TestBed.get(SummaryEffects);
    spyOn(summaryService, 'getPricedItems').and.returnValue(throwError('error loading priced items'));
    
    const toastServiceStub = TestBed.get(ToastService);
    const toastSpy = spyOn(toastServiceStub, 'error').and.callFake(() => console.log("fake toast"));

    actions$ = hot('a', { a: new LoadPricedItems() });

    expect(subject.loadPricedItems$).toBeObservable(
      hot('a', { a: new PricedItemsLoadError('error loading priced items') })
    );
    expect(toastSpy).toHaveBeenCalled();
  });
});


