import { TakeoffDataModel, TakeoffViewModel } from './../../takeoff/models/takeoff-model';
import {Action} from '@ngrx/store';
import { TakeoffDeleteAll } from '../../takeoff/models/takeoff-delete';

export enum TakeoffActionTypes {
  LoadTakeoff = "[Takeoff] Load Takeoff",
  TakeoffLoaded = "[Takeoff] Takeoff Loaded",
  TakeoffLoadError = "[Takeoff] Takeoff Load Error",
  TakeoffSaveError = "[Takeoff] Takeoff Save Error",
  SaveTakeoff = "[Takeoff] Save Takeoff",
  TakeoffSaved = "[Takeoff] Takeoff Saved",
  UpdateTakeoff = "[Takeoff] Update Takeoff",
  TakeoffUpdated = "[Takeoff] Takeoff Updated",
  DeleteAllTakeoff = "[Takeoff] Delete All Takeoff",
  AllTakeoffsDeleted = "[Takeoff] All Takeoffs Deleted",
  UnloadTakeoff = "[Takeoff]  UnloadTakeoff",
  CreateTakeoffCanvasCommand = "[Takeoff] Takeoff Canvas Command Created"
}

export class LoadTakeoff implements Action {
 readonly type = TakeoffActionTypes.LoadTakeoff;
 constructor(public payload: string) { }
}

export class UnloadTakeoff implements Action {
  readonly type = TakeoffActionTypes.UnloadTakeoff;
}

export class TakeoffLoadError implements Action {
 readonly type = TakeoffActionTypes.TakeoffLoadError;
 constructor(public payload: any) { }
}

export class TakeoffSaveError implements Action {
  readonly type = TakeoffActionTypes.TakeoffSaveError;
  constructor(public payload: any) {}
}

export class TakeoffSaved implements Action {
  readonly type = TakeoffActionTypes.TakeoffSaved;
  constructor(public payload: any) {}
}

export class TakeoffLoaded implements Action {
 readonly type = TakeoffActionTypes.TakeoffLoaded;
 constructor(public payload: TakeoffViewModel[]) { }
}

export class SaveTakeoff implements Action {
  readonly type = TakeoffActionTypes.SaveTakeoff;
  constructor( public payload: TakeoffViewModel, public counts: any) {}
}

export class TakeoffUpdated implements Action {
  readonly type = TakeoffActionTypes.TakeoffUpdated;
  constructor( public payload: TakeoffViewModel[], public counts: any) {}
}

export class DeleteAllTakeoff implements Action {
  readonly type = TakeoffActionTypes.DeleteAllTakeoff;
  constructor( public payload: TakeoffDeleteAll ) {}
}

export class AllTakeoffsDeleted implements Action {
  readonly type = TakeoffActionTypes.AllTakeoffsDeleted;
  constructor( public payload: any ) {}
}

export class CreateTakeoffCanvasCommand implements Action {
  readonly type = TakeoffActionTypes.CreateTakeoffCanvasCommand;
  constructor( public payload: any ) {}
}

export type TakeoffAction = LoadTakeoff | TakeoffLoaded | TakeoffLoadError | UnloadTakeoff | SaveTakeoff | CreateTakeoffCanvasCommand | TakeoffUpdated;

export const fromTakeoffActions = {
  LoadTakeoff,
  UnloadTakeoff,
  TakeoffLoaded,
  TakeoffLoadError,
  SaveTakeoff,
  CreateTakeoffCanvasCommand,
  TakeoffUpdated
};
