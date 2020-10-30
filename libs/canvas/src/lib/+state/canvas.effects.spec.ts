import { TestBed, async } from '@angular/core/testing';

import { Observable } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';

import { NxModule, DataPersistence } from '@nrwl/angular';
import { hot } from '@nrwl/angular/testing';

import { CanvasEffects } from './canvas.effects';
import { LoadCanvas, CanvasLoaded } from './canvas.actions';

describe('CanvasEffects', () => {
  let actions: Observable<any>;
  let effects: CanvasEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [CanvasEffects, DataPersistence, provideMockActions(() => actions)]
    });

    effects = TestBed.inject(CanvasEffects);
  });

  describe('loadCanvas$', () => {
    it('should work', () => {
      actions = hot('-a-|', { a: new LoadCanvas() });
      expect(effects.loadCanvas$).toBeObservable(hot('-a-|', { a: new CanvasLoaded([]) }));
    });
  });
});
