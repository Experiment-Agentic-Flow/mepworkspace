/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import * as actions from '../+state/ps-shell.actions';
import { createEffect } from '@ngrx/effects';
import { Actions, ofType } from '@ngrx/effects';
import {
  switchMap,
  map,
  withLatestFrom,
  catchError,
  filter
} from 'rxjs/operators';
import { Store } from '@ngrx/store';
import { DataAccessMsdsService } from '@contentselectorworkspacenew/shared/data-access-msds';

@Injectable()
export class PSEffects {
  constructor(
    private actions$: Actions,
    private store$: Store<any>,
    private dataService: DataAccessMsdsService
  ) {}

  loadManufacturers$ = createEffect(() =>
    // this.actions$.pipe(
    //   // ofType(actions.loadDiametersSuccess),
    //   withLatestFrom(this.store$.select(store => store.Filters)),
    //   switchMap(([action, store]) =>
    //     this.dataService
    //       .getManufacturersAndProductLines(store.discipline, [store.fitting])
    //       .pipe(
    //         map(manufacturerQueryResult =>
    //           actions.loadManufacturersSuccess({
    //             manufacturers: manufacturerQueryResult
    //           })
    //         ),
    //         catchError(err => of(actions.LoadFail({ newError: err })))
    //       )
    //   )
    // )
  );
}
