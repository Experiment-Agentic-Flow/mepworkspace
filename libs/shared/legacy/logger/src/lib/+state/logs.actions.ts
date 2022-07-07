import { Action } from '@ngrx/store';
import { Log } from './logs.reducer';

export enum LogsActionTypes {
  LoadLogs = '[Logs] Load Logs',
  LogsLoaded = '[Logs] Logs Loaded',
  LogsLoadError = '[Logs] Logs Load Error',

  AddLog = '[Logs] Add Log',
  LogAdded = '[Logs] Log Added',
  AddLogError = '[Logs] Error Adding Log',
  LogCleared = '[Logs] Log Cleared',
}

export class LoadLogs implements Action {
  readonly type = LogsActionTypes.LoadLogs;
}

export class LogsLoadError implements Action {
  readonly type = LogsActionTypes.LogsLoadError;
  constructor(public payload: any) {}
}

export class LogsLoaded implements Action {
  readonly type = LogsActionTypes.LogsLoaded;
  constructor(public payload: Log[]) {}
}

export class AddLog implements Action {
  readonly type = LogsActionTypes.AddLog;
  constructor(public logType: string, public message: string) {}
}

export class LogAdded implements Action {
  readonly type = LogsActionTypes.LogAdded;
  constructor(public payload: Log) {}
}

export class LogCleared implements Action {
  readonly type = LogsActionTypes.LogCleared;
  constructor(public payload: string) {}
}

export class AddLogError implements Action {
  readonly type = LogsActionTypes.AddLogError;
  constructor(public payload: any) {}
}

export type LogsAction = LoadLogs | LogsLoaded | LogsLoadError | LogAdded | LogCleared | AddLog | AddLogError;

export const fromLogsActions = {
  LoadLogs,
  LogsLoaded,
  LogsLoadError,
  AddLog,
  LogAdded,
  LogCleared,
  AddLogError,
};
