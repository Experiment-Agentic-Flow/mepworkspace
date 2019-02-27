import { TakeoffDataModel, TakeoffViewModel } from './../../takeoff/models/takeoff-model';
import {Action} from '@ngrx/store';
import { TakeoffDeleteRequest } from '../../takeoff/models/takeoff-delete';
import { CanvasCommand } from '../../takeoff/models/canvasCommand';

export enum TakeoffActionTypes {
  LoadTakeoff = "[Takeoff] Load Takeoff",
  TakeoffLoaded = "[Takeoff] Takeoff Loaded",
  TakeoffLoadError = "[Takeoff] Takeoff Load Error",
  SaveTakeoff = "[Takeoff] Save Takeoff",
  TakeoffSaved = "[Takeoff] Takeoff Saved",
  TakeoffSaveError = "[Takeoff] Takeoff Save Error",
  UpdateTakeoff = "[Takeoff] Update Takeoff",
  TakeoffUpdated = "[Takeoff] Takeoff Updated",
  DeleteTakeoff = "[Takeoff] Delete All Takeoff",
  TakeoffDeleted = "[Takeoff] All Takeoffs Deleted",
  DeleteTakeoffError = "[Takeoff] Takeoff Deleted Error",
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

export class DeleteTakeoff implements Action {
  readonly type = TakeoffActionTypes.DeleteTakeoff;
  constructor( public payload: TakeoffDeleteRequest ) {}
}

export class TakeoffDeleted implements Action {
  readonly type = TakeoffActionTypes.TakeoffDeleted;
  constructor( public payload: any ) {}
}

export class DeleteTakeoffError implements Action {
  readonly type = TakeoffActionTypes.DeleteTakeoffError;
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

export type TakeoffAction = LoadTakeoff | TakeoffLoaded | TakeoffLoadError | UnloadTakeoff | SaveTakeoff | TakeoffDeleted | AddTakeoffCanvasCommand | ClearTakeoffCanvasCommand | TakeoffUpdated | ChangeTakeoffScale;

export const fromTakeoffActions = {
  LoadTakeoff,
  UnloadTakeoff,
  TakeoffLoaded,
  TakeoffLoadError,
  SaveTakeoff,
  AddTakeoffCanvasCommand,
  ClearTakeoffCanvasCommand,
  TakeoffUpdated,
  ChangeTakeoffScale,
  TakeoffDeleted
};
