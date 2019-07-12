import { Injectable } from '@angular/core';
import { Actions, Effect, ofType } from '@ngrx/effects';
import { createEffect } from '@ngrx/effects';
import * as actions from '../+state/es-shell.actions';
import { map, switchMap, catchError } from 'rxjs/operators';
import {
  Manufacturer,
  DataAccessMsdsService
} from '@contentselectorworkspacenew/shared/data-access-msds';
import { Action } from '@ngrx/store';

@Injectable()
export class ESEffects {
  loadManufacturers$ = createEffect(() =>
    this.actions$.pipe(
      ofType(actions.changeFitting),
      switchMap(
        async () =>
          await this.dataService.getManufacturers().then(manufacturers =>
            actions.loadManufacturerAndPlsSuccess({
              manufacturers: manufacturers
            })
          )
      )
    )
  );

  constructor(
    private actions$: Actions,
    private dataService: DataAccessMsdsService
  ) {}
}
