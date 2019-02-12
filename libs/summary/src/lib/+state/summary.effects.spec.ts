import { TestBed, async } from '@angular/core/testing';

import { Observable } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';

import { NxModule } from '@nrwl/nx';
import { DataPersistence } from '@nrwl/nx';
import { hot } from '@nrwl/nx/testing';

import { SummaryEffects } from './summary.effects';
import { LoadSummary, SummaryLoaded } from './summary.actions';

describe('SummaryEffects', () => {
  let actions: Observable<any>;
  let effects: SummaryEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [SummaryEffects, DataPersistence, provideMockActions(() => actions)]
    });

    effects = TestBed.get(SummaryEffects);
  });

  describe('loadSummary$', () => {
    it('should work', () => {
      actions = hot('-a-|', { a: new LoadSummary() });
      expect(effects.loadSummary$).toBeObservable(hot('-a-|', { a: new SummaryLoaded([]) }));
    });
  });
});
