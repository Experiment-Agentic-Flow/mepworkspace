import { TestBed, async } from '@angular/core/testing';

import { Observable } from 'rxjs';

import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';

import { NxModule, DataPersistence } from '@nrwl/angular';
import { hot } from '@nrwl/angular/testing';

import { SymbolPointsEffects } from './symbol-points.effects';
import * as SymbolPointsActions from './symbol-points.actions';

describe('SymbolPointsEffects', () => {
  let actions: Observable<any>;
  let effects: SymbolPointsEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot()],
      providers: [SymbolPointsEffects, DataPersistence, provideMockActions(() => actions), provideMockStore()],
    });

    effects = TestBed.get(SymbolPointsEffects);
  });

  describe('loadSymbolPoints$', () => {
    it('should work', () => {
      actions = hot('-a-|', { a: SymbolPointsActions.loadSymbolPoints() });

      const expected = hot('-a-|', { a: SymbolPointsActions.loadSymbolPointsSuccess({ symbolPoints: [] }) });

      expect(effects.loadSymbolPoints$).toBeObservable(expected);
    });
  });
});
