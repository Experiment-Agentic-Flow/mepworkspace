/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { concatMap, map } from 'rxjs/operators';
import { BackendService } from '../../../../../utils/src';
import {
  GetDisplayUnits,
  GetDisplayUnitsSuccess,
  GetVisibleInvisibleSystems,
  GetVisibleInvisibleSystemsSuccess,
} from './system-manager-actions';

@Injectable()
export class SystemManagerEffects {
  constructor(private readonly actions$: Actions, private backendService: BackendService) {}

  getVisibleInvisibleSystems$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(GetVisibleInvisibleSystems),
      concatMap((action) =>
        this.backendService
          .getVisibleInvisibleSystems(action.unitType)
          .pipe(map((data) => GetVisibleInvisibleSystemsSuccess({ visibleInvisibleSystems: data })))
      )
    );
  });

  getDisplayUnits$ = createEffect(() => {
    return this.actions$.pipe(
        ofType(GetDisplayUnits),
        concatMap(() =>
            this.backendService
            .getDisplayUnits()
            .pipe(map((data) => data && GetDisplayUnitsSuccess({ response: data })))
        )
    );
 });

}
