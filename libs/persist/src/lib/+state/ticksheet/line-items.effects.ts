import { Injectable } from '@angular/core';
import { Effect, Actions } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/nx';

import { LineItemsState } from './line-items.reducer';
import {
  LoadLineItems,
  LineItemsLoaded,
  LineItemsLoadError,
  LineItemsActionTypes
} from './line-items.actions';

@Injectable({
  providedIn: 'root'
})

export class LineItemsEffects {
  @Effect()
  loadLineItems$ = this.dataPersistence.fetch(
    LineItemsActionTypes.LoadLineItems,
    {
      run: (action: LoadLineItems, state: LineItemsState) => {
        // Your custom REST 'load' logic goes here. For now just return an empty list...
        return new LineItemsLoaded([]);
      },

      onError: (action: LoadLineItems, error) => {
        console.error('Error', error);
        return new LineItemsLoadError(error);
      }
    }
  );

  constructor(
    // private actions$: Actions,
    private dataPersistence: DataPersistence<LineItemsState>
  ) {}
}
