import { TestBed, async } from '@angular/core/testing';

import { Observable } from 'rxjs';

import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';

import { NxModule, DataPersistence } from '@nrwl/angular';
import { hot } from '@nrwl/angular/testing';

import { GraphicalTakeoffEffects } from './graphical-takeoff.effects';
import * as GraphicalTakeoffActions from './graphical-takeoff.actions';

describe('GraphicalTakeoffEffects', () => {
  let actions: Observable<any>;
  let effects: GraphicalTakeoffEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot()],
      providers: [GraphicalTakeoffEffects, DataPersistence, provideMockActions(() => actions), provideMockStore()],
    });

    effects = TestBed.get(GraphicalTakeoffEffects);
  });

  describe('loadGraphicalTakeoff$', () => {
    it('should work', () => {
      actions = hot('-a-|', { a: GraphicalTakeoffActions.loadGraphicalTakeoff() });

      const expected = hot('-a-|', {
        a: GraphicalTakeoffActions.loadGraphicalTakeoffSuccess({ graphicalTakeoff: [] }),
      });

      expect(effects.loadGraphicalTakeoff$).toBeObservable(expected);
    });
  });
});
