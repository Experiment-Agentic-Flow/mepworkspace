import { Injectable } from '@angular/core';
import { Effect, Actions } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/angular';

import { CanvasPartialState } from './canvas.reducer';
import { LoadCanvas, CanvasLoaded, CanvasLoadError, CanvasActionTypes } from './canvas.actions';
import { throwError } from 'rxjs';

@Injectable()
export class CanvasEffects {

  isUnitTestEffectError: boolean = false;

  @Effect() loadCanvas$ = this.dataPersistence.fetch(CanvasActionTypes.LoadCanvas, {
    run: (action: LoadCanvas, state: CanvasPartialState) => {
      if ( this.isUnitTestEffectError === true ) {
        return throwError('Error in loadCanvas');
      }
      else {
        return new CanvasLoaded([]);
      }
    },
    onError: (action: LoadCanvas, error) => {
      console.error('Error', error);
      return new CanvasLoadError(error);
    }
  });

  constructor(private actions$: Actions, private dataPersistence: DataPersistence<CanvasPartialState>) {}
}
