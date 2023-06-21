import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { hot } from 'jasmine-marbles';
import { Observable } from 'rxjs';

import * as CableActions from './cable.actions';
import { CableEffects } from './cable.effects';
import { HttpClientModule } from '@angular/common/http';
import { CableDataAccessConfig } from '../config/cable.config';

describe('CableEffects', () => {
  let actions: Observable<Action>;
  let effects: CableEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientModule],
      providers: [CableEffects, provideMockActions(() => actions), provideMockStore(), CableDataAccessConfig],
    });

    effects = TestBed.inject(CableEffects);
  });

  describe('init$', () => {
    it('should work', () => {
      actions = hot('-a-|', { a: CableActions.initCable() });

      const expected = hot('-a-|', { a: CableActions.loadCableSuccess({ cable: [] }) });

      expect(effects.init$).toBeObservable(expected);
    });
  });
});
