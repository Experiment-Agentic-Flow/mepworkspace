import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { hot } from 'jasmine-marbles';
import { Observable } from 'rxjs';

import * as MepGridViewsActions from './mep-grid-views.actions';
import { MepGridViewsEffects } from './mep-grid-views.effects';

describe('MepGridViewsEffects', () => {
  let actions: Observable<Action>;
  let effects: MepGridViewsEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [MepGridViewsEffects, provideMockActions(() => actions), provideMockStore()],
    });

    effects = TestBed.inject(MepGridViewsEffects);
  });

  describe('init$', () => {
    it('should work', () => {
      actions = hot('-a-|', { a: MepGridViewsActions.initMepGridViews() });

      const expected = hot('-a-|', { a: MepGridViewsActions.loadMepGridViewsSuccess({ mepGridViews: [] }) });

      expect(effects.init$).toBeObservable(expected);
    });
  });
});
