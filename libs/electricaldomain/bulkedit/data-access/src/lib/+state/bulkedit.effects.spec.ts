import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { hot } from 'jasmine-marbles';
import { Observable } from 'rxjs';

import * as BulkEditActions from './bulkedit.actions';
import { BulkEditEffects } from './bulkedit.effects';

describe('BulkEditEffects', () => {
  let actions: Observable<Action>;
  let effects: BulkEditEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [BulkEditEffects, provideMockActions(() => actions), provideMockStore()],
    });

    effects = TestBed.inject(BulkEditEffects);
  });

  describe('init$', () => {
    it('should work', () => {
      actions = hot('-a-|', { a: BulkEditActions.initBulkEdit() });

      const expected = hot('-a-|', { a: BulkEditActions.loadBulkEditSuccess({ bulkEdit: [] }) });

      expect(effects.init$).toBeObservable(expected);
    });
  });
});
