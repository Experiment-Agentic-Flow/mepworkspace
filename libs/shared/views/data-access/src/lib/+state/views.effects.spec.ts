import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { NxModule } from '@nrwl/angular';
import { hot } from '@nrwl/angular/testing';
import { Observable } from 'rxjs';

import * as ViewsActions from './views.actions';
import { ViewsEffects } from './views.effects';

describe('ViewsEffects', () => {
  let actions: Observable<Action>;
  let effects: ViewsEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot()],
      providers: [ViewsEffects, provideMockActions(() => actions), provideMockStore()],
    });

    effects = TestBed.inject(ViewsEffects);
  });

  describe('init$', () => {
    it('should work', () => {
      actions = hot('-a-|', { a: ViewsActions.init() });

      const expected = hot('-a-|', { a: ViewsActions.loadViewsSuccess({ views: [] }) });

      expect(effects.init$).toBeObservable(expected);
    });
  });
});
