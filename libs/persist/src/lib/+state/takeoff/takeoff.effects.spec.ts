import { TestBed, async } from '@angular/core/testing';

import { Observable } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';

import { NxModule } from '@nrwl/nx';
import { DataPersistence } from '@nrwl/nx';
import { hot } from '@nrwl/nx/testing';

import { TakeoffEffects } from './takeoff.effects';
import { LoadTakeoff, TakeoffLoaded } from './takeoff.actions';

describe('TakeoffEffects', () => {
  let actions: Observable<any>;
  let effects: TakeoffEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        NxModule.forRoot(),
        StoreModule.forRoot({}),
        EffectsModule.forRoot([])
      ],
      providers: [
        TakeoffEffects,
        DataPersistence,
        provideMockActions(() => actions)
      ]
    });

    effects = TestBed.get(TakeoffEffects);
  });

  describe('loadTakeoff$', () => {
    it('should work', () => {
      actions = hot('-a-|', { a: new LoadTakeoff() });
      expect(effects.loadTakeoff$).toBeObservable(
        hot('-a-|', { a: new TakeoffLoaded([]) })
      );
    });
  });
});
