import { TestBed, async } from '@angular/core/testing';

import { Observable } from 'rxjs';

import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';

import { NxModule, DataPersistence } from '@nrwl/angular';
import { hot } from '@nrwl/angular/testing';

import { LayersEffects } from './layers.effects';
import * as LayersActions from './layers.actions';

describe('LayersEffects', () => {
  let actions: Observable<any>;
  let effects: LayersEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot()],
      providers: [LayersEffects, DataPersistence, provideMockActions(() => actions), provideMockStore()],
    });

    effects = TestBed.get(LayersEffects);
  });

  describe('loadLayers$', () => {
    it('should work', () => {
      actions = hot('-a-|', { a: LayersActions.loadLayers() });

      const expected = hot('-a-|', { a: LayersActions.loadLayersSuccess({ layers: [] }) });

      expect(effects.loadLayers$).toBeObservable(expected);
    });
  });
});
