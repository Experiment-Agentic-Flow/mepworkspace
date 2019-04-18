import { Action } from '@ngrx/store';
import { Entity } from './systemwbses.reducer';

export enum SystemwbsesActionTypes {
  LoadSystemwbses = '[Systemwbses] Load Systemwbses',
  SystemwbsesLoaded = '[Systemwbses] Systemwbses Loaded',
  SystemwbsesLoadError = '[Systemwbses] Systemwbses Load Error'
}

export class LoadSystemwbses implements Action {
  readonly type = SystemwbsesActionTypes.LoadSystemwbses;
}

export class SystemwbsesLoadError implements Action {
  readonly type = SystemwbsesActionTypes.SystemwbsesLoadError;
  constructor(public payload: any) {}
}

export class SystemwbsesLoaded implements Action {
  readonly type = SystemwbsesActionTypes.SystemwbsesLoaded;
  constructor(public payload: Entity[]) {}
}

export type SystemwbsesAction = LoadSystemwbses | SystemwbsesLoaded | SystemwbsesLoadError;

export const fromSystemwbsesActions = {
  LoadSystemwbses,
  SystemwbsesLoaded,
  SystemwbsesLoadError
};
