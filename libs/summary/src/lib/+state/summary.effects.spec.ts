import { TestBed, async } from '@angular/core/testing';

import { Observable, of, throwError } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';

import { NxModule } from '@nrwl/nx';
import { DataPersistence } from '@nrwl/nx';
import { hot } from '@nrwl/nx/testing';

import { SummaryEffects } from './summary.effects';
import { LoadPipingItems, PipingItemsLoaded, PipingItemsLoadError } from './summary.actions';
import { SummaryService } from '../services/summary.service';
import { ToastService } from '@hcworkspace/toast';

describe('SummaryEffects', () => {
  let actions$: Observable<any>;
  

  beforeEach(() => {

    const summaryService: SummaryService = <any>{
      getPipingItems() { return of() }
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

  it('should dispatch a LoadPipingItems action and return an observable of piping items', () => {

    const summaryService = TestBed.get(SummaryService);
    const subject = TestBed.get(SummaryEffects);
    const pipingItems = ['piping item 1', 'piping items 2'];
    spyOn(summaryService, 'getPipingItems').and.returnValue(of(pipingItems));
    actions$ = hot('-a-|', { a: new LoadPipingItems() });

    expect(subject.loadPipingItems$).toBeObservable(hot('-a-|', { a: new PipingItemsLoaded(<any>pipingItems) }));
  });

  it('should handle errors by returning a piping items load error action and notify the user', () => {

    const summaryService = TestBed.get(SummaryService);
    const subject = TestBed.get(SummaryEffects);
    spyOn(summaryService, 'getPipingItems').and.returnValue(throwError('error loading piping items'));
    
    const toastServiceStub = TestBed.get(ToastService);
    const toastSpy = spyOn(toastServiceStub, 'error').and.callFake(() => console.log("fake toast"));

    actions$ = hot('a', { a: new LoadPipingItems() });

    expect(subject.loadPipingItems$).toBeObservable(
      hot('a', { a: new PipingItemsLoadError('error loading piping items') })
    );
    expect(toastSpy).toHaveBeenCalled();
  });
});


