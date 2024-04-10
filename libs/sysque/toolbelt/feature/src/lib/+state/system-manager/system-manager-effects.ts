/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { concatMap, map } from 'rxjs/operators';
import { BackendService } from '../../../../../utils/src';
import {
  GetReturnCodeAfterExport,
  GetReturnCodeAfterExportSuccess,
  GetVisibleInvisibleSystems,
  GetVisibleInvisibleSystemsSuccess,
} from './system-manager-actions';

@Injectable()
export class SystemManagerEffects {
  constructor(private readonly actions$: Actions, private backendService: BackendService) {}

  getVisibleInvisibleSystems$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(GetVisibleInvisibleSystems),
      concatMap(() =>
        this.backendService
          .getVisibleInvisibleSystems()
          .pipe(map((data) => GetVisibleInvisibleSystemsSuccess({ visibleInvisibleSystems: data })))
      )
    );
  });

  onExportButtonClicked$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(GetReturnCodeAfterExport),
      concatMap((action) => {
        return this.backendService
          .onExportButtonClicked(action.selectedSystems)
          .pipe(map((data) => GetReturnCodeAfterExportSuccess({ returnCodeExport: data })));
      })
    );
  });
}
