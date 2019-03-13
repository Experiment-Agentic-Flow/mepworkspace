import { TestBed, async } from '@angular/core/testing';

import { Observable } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';

import { NxModule } from '@nrwl/nx';
import { DataPersistence } from '@nrwl/nx';
import { hot } from '@nrwl/nx/testing';

import { SummariesEffects } from './summaries.effects';
import { LoadSummaries, SummariesLoaded } from './summaries.actions';

describe('SummariesEffects', () => {
  let actions: Observable<any>;
  let effects: SummariesEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [SummariesEffects, DataPersistence, provideMockActions(() => actions)]
    });

    effects = TestBed.get(SummariesEffects);
  });

  describe('loadSummaries$', () => {
    it('should work', () => {
      actions = hot('-a-|', { a: new LoadSummaries() });
      expect(effects.loadSummaries$).toBeObservable(hot('-a-|', { a: new SummariesLoaded([]) }));
    });
  });
});
