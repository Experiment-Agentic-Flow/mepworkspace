import { Injectable } from '@angular/core';
import { Effect, Actions } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/angular';

import { LogsPartialState, Log } from './logs.reducer';
import { AddLog, LoadLogs, LogsLoaded, LogsLoadError, LogsActionTypes, LogAdded, AddLogError } from './logs.actions';
import { LoggerService } from '../services/logger.service';
import { map } from 'rxjs/operators';

@Injectable()
export class LogsEffects {
  @Effect()
  loadLogs$ = this.dataPersistence.fetch(LogsActionTypes.LoadLogs, {
    run: (action: LoadLogs, state: LogsPartialState) => {
      return this.loggerService.getLogs().pipe(
        map ( data => {
          return new LogsLoaded(data);
        })
      )
    },

    onError: (action: LoadLogs, error) => {
      console.error('Error', error);
      return new LogsLoadError(error);
    }
  });

  @Effect()
  saveLog$ = this.dataPersistence.pessimisticUpdate(LogsActionTypes.AddLog, {
    run: (action: AddLog) => {
      return this.loggerService.saveLog(action.logType, action.message).pipe(
        map ( data => {
          return new LogAdded(data);
        })
      )
    },
    onError: (action: AddLog, error) => {
      console.error('Error', error);
      return new AddLogError(error);
    }
  });

  constructor(
    private actions$: Actions,
    private dataPersistence: DataPersistence<LogsPartialState>,
    private loggerService: LoggerService) {}
}
