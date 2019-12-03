import { Action } from '@ngrx/store';
import { Entity } from './scheduleitems.reducer';

export enum ScheduleitemsActionTypes {
  LoadScheduleitems = '[Scheduleitems] Load Scheduleitems',
  ScheduleitemsLoaded = '[Scheduleitems] Scheduleitems Loaded',
  ScheduleitemsLoadError = '[Scheduleitems] Scheduleitems Load Error'
}

export class LoadScheduleitems implements Action {
  readonly type = ScheduleitemsActionTypes.LoadScheduleitems;
}

export class ScheduleitemsLoadError implements Action {
  readonly type = ScheduleitemsActionTypes.ScheduleitemsLoadError;
  constructor(public payload: any) {}
}

export class ScheduleitemsLoaded implements Action {
  readonly type = ScheduleitemsActionTypes.ScheduleitemsLoaded;
  constructor(public payload: Entity[]) {}
}

export type ScheduleitemsAction = LoadScheduleitems | ScheduleitemsLoaded | ScheduleitemsLoadError;

export const fromScheduleitemsActions = {
  LoadScheduleitems,
  ScheduleitemsLoaded,
  ScheduleitemsLoadError
};
