import { Injectable } from '@angular/core';
import { Effect, Actions } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/angular';

import { SocketsPartialState } from './sockets.reducer';
import { LoadSockets, SocketsLoaded, SocketsLoadError, SocketsActionTypes } from './sockets.actions';

@Injectable()
export class SocketsEffects {
  @Effect()
  loadSockets$ = this.dataPersistence.fetch(SocketsActionTypes.LoadSockets, {
    run: (action: LoadSockets, state: SocketsPartialState) => {
      // Your custom REST 'load' logic goes here. For now just return an empty list...
      return new SocketsLoaded([]);
    },

    onError: (action: LoadSockets, error) => {
      console.error('Error', error);
      return new SocketsLoadError(error);
    }
  });

  constructor(private actions$: Actions, private dataPersistence: DataPersistence<SocketsPartialState>) {}
}
