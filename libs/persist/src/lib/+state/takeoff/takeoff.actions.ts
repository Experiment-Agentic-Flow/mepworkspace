import { TakeoffDataModel, TakeoffViewModel } from './../../takeoff/models/takeoff-model';
import {Action} from '@ngrx/store';
import { TakeoffDeleteAll } from '../../takeoff/models/takeoff-delete';
import { CanvasCommand } from '../../takeoff/models/canvasCommand';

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
  AddTakeoffCanvasCommand = "[Takeoff] Takeoff Canvas Command Added",
  ClearTakeoffCanvasCommand = "[Takeoff] Takeoff Canvas Command Cleared",
  ChangeTakeoffScale = "[Takeoff] Change Takeoff Scale"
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

export class AddTakeoffCanvasCommand implements Action {
  readonly type = TakeoffActionTypes.AddTakeoffCanvasCommand;
  constructor( public payload: CanvasCommand ) {}
}

export class ClearTakeoffCanvasCommand implements Action {
  readonly type = TakeoffActionTypes.ClearTakeoffCanvasCommand;
  constructor( public payload: string ) {}
}

export class ChangeTakeoffScale implements Action {
  readonly type = TakeoffActionTypes.ChangeTakeoffScale;
  constructor(public payload: string, public scale: any) { }
 }

export type TakeoffAction = LoadTakeoff | TakeoffLoaded | TakeoffLoadError | UnloadTakeoff | SaveTakeoff | AddTakeoffCanvasCommand | ClearTakeoffCanvasCommand | TakeoffUpdated | ChangeTakeoffScale;

export const fromTakeoffActions = {
  LoadTakeoff,
  UnloadTakeoff,
  TakeoffLoaded,
  TakeoffLoadError,
  SaveTakeoff,
  AddTakeoffCanvasCommand,
  ClearTakeoffCanvasCommand,
  TakeoffUpdated,
  ChangeTakeoffScale
};
