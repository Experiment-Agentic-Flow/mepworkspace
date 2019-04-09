import { TestBed, async } from '@angular/core/testing';

import { Observable } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';

import { NxModule } from '@nrwl/nx';
import { DataPersistence } from '@nrwl/nx';
import { hot } from '@nrwl/nx/testing';

import { CostlibrariesEffects } from './costlibraries.effects';
import { LoadCostlibraries, CostlibrariesLoaded } from './costlibraries.actions';

describe('CostlibrariesEffects', () => {
  let actions: Observable<any>;
  let effects: CostlibrariesEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [CostlibrariesEffects, DataPersistence, provideMockActions(() => actions)]
    });

    effects = TestBed.get(CostlibrariesEffects);
  });

  describe('loadCostlibraries$', () => {
    it('should work', () => {
      actions = hot('-a-|', { a: new LoadCostlibraries() });
      expect(effects.loadCostlibraries$).toBeObservable(hot('-a-|', { a: new CostlibrariesLoaded([]) }));
    });
  });
});
