import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { hot } from 'jasmine-marbles';
import { Observable } from 'rxjs';

import * as SharedGraphicalTakeoffActions from './shared-graphical-takeoff.actions';
import { SharedGraphicalTakeoffEffects } from './shared-graphical-takeoff.effects';

describe('SharedGraphicalTakeoffEffects', () => {
  let actions: Observable<Action>;
  let effects: SharedGraphicalTakeoffEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [SharedGraphicalTakeoffEffects, provideMockActions(() => actions), provideMockStore()],
    });

    effects = TestBed.inject(SharedGraphicalTakeoffEffects);
  });

  describe('init$', () => {
    it('should work', () => {
      actions = hot('-a-|', { a: SharedGraphicalTakeoffActions.initSharedGraphicalTakeoff() });

      const expected = hot('-a-|', {
        a: SharedGraphicalTakeoffActions.loadSharedGraphicalTakeoffSuccess({ sharedGraphicalTakeoff: [] }),
      });

      expect(effects.init$).toBeObservable(expected);
    });
  });
});
