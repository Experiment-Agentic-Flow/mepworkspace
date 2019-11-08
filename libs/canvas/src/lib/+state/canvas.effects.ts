import { Injectable } from '@angular/core';
import { Effect, Actions } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/angular';

import { CanvasPartialState } from './canvas.reducer';
import { LoadCanvas, CanvasLoaded, CanvasLoadError, CanvasActionTypes } from './canvas.actions';

@Injectable()
export class CanvasEffects {
  @Effect() loadCanvas$ = this.dataPersistence.fetch(CanvasActionTypes.LoadCanvas, {
    run: (action: LoadCanvas, state: CanvasPartialState) => {
      // Your custom REST 'load' logic goes here. For now just return an empty list...
      return new CanvasLoaded([]);
    },

    onError: (action: LoadCanvas, error) => {
      console.error('Error', error);
      return new CanvasLoadError(error);
    }
  });

  constructor(private actions$: Actions, private dataPersistence: DataPersistence<CanvasPartialState>) {}
}
