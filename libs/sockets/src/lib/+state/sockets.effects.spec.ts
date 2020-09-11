import { TestBed, async } from '@angular/core/testing';

import { Observable } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';

import { NxModule } from '@nrwl/angular';
import { DataPersistence } from '@nrwl/angular';
import { hot } from '@nrwl/angular/testing';

import { SocketsEffects } from './sockets.effects';
import { LoadSockets, SocketsLoaded } from './sockets.actions';

describe('SocketsEffects', () => {
  let actions: Observable<any>;
  let effects: SocketsEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [SocketsEffects, DataPersistence, provideMockActions(() => actions)]
    });

    effects = TestBed.get(SocketsEffects);
  });

  describe('loadSockets$', () => {
    it('should work', () => {
      actions = hot('-a-|', { a: new LoadSockets() });
      expect(effects.loadSockets$).toBeObservable(hot('-a-|', { a: new SocketsLoaded([]) }));
    });
  });
});
