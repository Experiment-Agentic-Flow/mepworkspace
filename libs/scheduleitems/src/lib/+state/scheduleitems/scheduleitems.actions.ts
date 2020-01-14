import { Action } from '@ngrx/store';
import { ScheduleItem } from '../../models/scheduleitem.model';

export enum ScheduleitemsActionTypes {
  LoadScheduleitems = '[Scheduleitems] Load Scheduleitems',
  ScheduleitemsLoaded = '[Scheduleitems] Scheduleitems Loaded',
  ScheduleitemsLoadError = '[Scheduleitems] Scheduleitems Load Error',
  SaveScheduleitem = "[Scheduleitems] Save ScheduleItem",
  ScheduleitemSaved = "[Scheduleitems] ScheduleItem Saved",
  ScheduleitemSaveError = "[Scheduleitems] ScheduleItem Save Error"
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
  constructor(public payload: ScheduleItem[]) {}
}

export class SaveScheduleitem implements Action {
  readonly type = ScheduleitemsActionTypes.SaveScheduleitem;
  constructor(public payload: ScheduleItem) {}
}

export class ScheduleitemSaved implements Action {
  readonly type = ScheduleitemsActionTypes.ScheduleitemSaved;
  constructor() {}
}

export class ScheduleitemSaveError implements Action {
  readonly type = ScheduleitemsActionTypes.ScheduleitemSaveError;
  constructor(public payload: any) {}
}

export type ScheduleitemsAction = LoadScheduleitems | ScheduleitemsLoaded | ScheduleitemsLoadError | SaveScheduleitem | ScheduleitemSaved | ScheduleitemSaveError;

export const fromScheduleitemsActions = {
  LoadScheduleitems,
  ScheduleitemsLoaded,
  ScheduleitemsLoadError,
  SaveScheduleitem,
  ScheduleitemSaved,
  ScheduleitemSaveError
};