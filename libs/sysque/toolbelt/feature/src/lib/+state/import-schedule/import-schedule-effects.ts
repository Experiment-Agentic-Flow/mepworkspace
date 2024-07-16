/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { concatMap, map } from 'rxjs/operators';
import { BackendService } from '../../../../../utils/src/lib/sysque-backend/backend.service';
import {
  BrowseClick,
  BrowseClickSuccess,
  ChangeDialogHeight,
  ChangeDialogHeightSuccess,
  ImportScheduleClick,
  ImportScheduleClickSuccess,
} from './import-schedule-actions';
import { of } from 'rxjs';
import { GlobalConstants } from '../../constants/global-constants';
import { CallsService } from '../../../../../utils/src/lib/backend-calls/calls-backend-service';

@Injectable()
export class ImportScheduleEffects {
  constructor(private readonly actions$: Actions, private backendService: BackendService, private service: CallsService) {}

  changeDialogHeight$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(ChangeDialogHeight),
      concatMap((action) => {
        this.service.onWindowResize(GlobalConstants.OnCloseWindow, action.height);
        return of(ChangeDialogHeightSuccess({ response: 'OK' }));
      })
    );
  });

  browseClick$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(BrowseClick),
      concatMap(() =>
        this.backendService.browseClick().pipe(map((data) => data && BrowseClickSuccess({ response: data })))
      )
    );
  });

  importScheduleClick$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(ImportScheduleClick),
      concatMap((action) => {
        this.backendService.importScheduleClick(action.scheduleName);
        return of(ImportScheduleClickSuccess({ response: 'OK' }));
      })
    );
  });
}
