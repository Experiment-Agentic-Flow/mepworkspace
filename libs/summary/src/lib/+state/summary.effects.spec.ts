import { TestBed, async } from '@angular/core/testing';

import { Observable, of } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';

import { NxModule } from '@nrwl/nx';
import { DataPersistence } from '@nrwl/nx';
import { hot } from '@nrwl/nx/testing';

import { SummaryEffects } from './summary.effects';
import { LoadPipingItems, PipingItemsLoaded } from './summary.actions';
import { SummaryService } from '../services/summary.service';

describe('SummaryEffects', () => {
  let actions: Observable<any>;
  let effects: SummaryEffects;
  let summaryService: SummaryService = <any>{
    getPipingItems() { return of() }
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [
        SummaryEffects,
        { provide: SummaryService, useFactory: () => summaryService },
        DataPersistence,
        provideMockActions(() => actions)]
    });

    effects = TestBed.get(SummaryEffects);
  });

  it('should dispatch a LoadPipingItems action and return an observable of piping items', () => {

    let summaryService = TestBed.get(SummaryService);
    const pipingItems = ['piping item 1', 'piping items 2'];
    spyOn(summaryService, 'getPipingItems').and.returnValue(of(pipingItems));
    actions = hot('-a-|', { a: new LoadPipingItems() });

    expect(effects.loadPipingItems$).toBeObservable(hot('-a-|', { a: new PipingItemsLoaded(<any>pipingItems) }));
  });
});

