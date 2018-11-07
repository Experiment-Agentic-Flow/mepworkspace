import { TestBed, async } from '@angular/core/testing';

import { Observable } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';

import { NxModule } from '@nrwl/nx';
import { DataPersistence } from '@nrwl/nx';
import { hot } from '@nrwl/nx/testing';

import { ConfigureEffects } from './configure.effects';
import { LoadConfigure, ConfigureLoaded } from './configure.actions';

describe('ConfigureEffects', () => {
  let actions: Observable<any>;
  let effects: ConfigureEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        NxModule.forRoot(),
        StoreModule.forRoot({}),
        EffectsModule.forRoot([])
      ],
      providers: [
        ConfigureEffects,
        DataPersistence,
        provideMockActions(() => actions)
      ]
    });

    effects = TestBed.get(ConfigureEffects);
  });

  describe('loadConfigure$', () => {
    it('should work', () => {
      actions = hot('-a-|', { a: new LoadConfigure() });
      expect(effects.loadConfigure$).toBeObservable(
        hot('-a-|', { a: new ConfigureLoaded([]) })
      );
    });
  });
});
