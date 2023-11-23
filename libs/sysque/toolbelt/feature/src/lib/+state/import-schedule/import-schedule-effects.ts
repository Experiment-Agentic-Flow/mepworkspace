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

@Injectable()
export class ImportScheduleEffects {
  constructor(private readonly actions$: Actions, private backendService: BackendService) {}

  changeDialogDimensions$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(ChangeDialogHeight),
      concatMap((action) =>
        this.backendService
          .changeDialogHeight(action.height)
          .pipe(map((data) => data && ChangeDialogHeightSuccess({ response: data })))
      )
    );
  });

  browseClick$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(BrowseClick),
      concatMap((action) =>
        this.backendService.browseClick().pipe(map((data) => data && BrowseClickSuccess({ response: data })))
      )
    );
  });

  importScheduleClick$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(ImportScheduleClick),
      concatMap((action) =>
        this.backendService.importScheduleClick(action.scheduleName).pipe(map((data) => data && ImportScheduleClickSuccess({ response: data })))
      )
    );
  });
}
