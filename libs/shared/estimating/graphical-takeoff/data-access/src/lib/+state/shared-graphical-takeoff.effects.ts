import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { fetch } from '@nrwl/angular';

import * as SharedGraphicalTakeoffActions from './shared-graphical-takeoff.actions';

@Injectable()
export class SharedGraphicalTakeoffEffects {
  /** @deprecated generated code //TODO: replace or remove */
  init$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SharedGraphicalTakeoffActions.initSharedGraphicalTakeoff),
      fetch({
        run: (action) => {
          // Your custom service 'load' logic goes here. For now just return a success action...
          return SharedGraphicalTakeoffActions.loadSharedGraphicalTakeoffSuccess({ sharedGraphicalTakeoff: [] });
        },
        onError: (action, error) => {
          console.error('Error', error);
          return SharedGraphicalTakeoffActions.loadSharedGraphicalTakeoffFailure({ error });
        },
      })
    )
  );

  constructor(private readonly actions$: Actions) {}
}
