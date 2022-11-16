import { Injectable } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { fetch, pessimisticUpdate } from '@nrwl/angular';

import { LogsPartialState } from './logs.reducer';
import { AddLog, LoadLogs, LogsLoaded, LogsLoadError, LogsActionTypes, LogAdded, AddLogError } from './logs.actions';
import { LoggerService } from '../services/logger.service';
import { map } from 'rxjs/operators';

@Injectable()
export class LogsEffects {
  loadLogs$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LogsActionTypes.LoadLogs),
      fetch({
        run: (action: LoadLogs, state: LogsPartialState) => {
          return this.loggerService.getLogs().pipe(
            map((data) => {
              return new LogsLoaded(data);
            })
          );
        },

        onError: (action: LoadLogs, error) => {
          console.error('Error', error);
          return new LogsLoadError(error);
        },
      })
    )
  );

  saveLog$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LogsActionTypes.AddLog),
      pessimisticUpdate({
        run: (action: AddLog) => {
          return this.loggerService.saveLog(action.logType, action.message).pipe(
            map((data) => {
              return new LogAdded(data);
            })
          );
        },
        onError: (action: AddLog, error) => {
          console.error('Error', error);
          return new AddLogError(error);
        },
      })
    )
  );

  constructor(
    private actions$: Actions,
    private loggerService: LoggerService
  ) {}
}
