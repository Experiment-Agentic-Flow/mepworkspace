import { Injectable } from '@angular/core';
import * as SharedTakeoffActions from '@hcworkspace/hcui/takeoff/shared/data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map } from 'rxjs/operators';
import * as HvacTakeoffAction from './hvac-takeoff.actions';

@Injectable()
export class HvacTakeoffEffects {
  constructor(private actions$: Actions) {}

  contentLoading$ = createEffect(() =>
    this.actions$.pipe(
      ofType(HvacTakeoffAction.contentSelected),
      map((action) => SharedTakeoffActions.takeoffContentLoading({ catalog: action.catalog, itemId: action.itemId}))
    )
  );
}
