import { TakeoffViewModel, TakeoffView } from './models/takeoff-model';
import {Action} from '@ngrx/store';
import { TakeoffDeleteRequest } from './models/takeoff-delete';
import { CanvasCommand, CanvasObject } from '@hcworkspace/canvas';
import { AuditTrailRecord } from '@hcworkspace/persist';

export enum TakeoffActionTypes {
  ApiErrorTakeoff = 'API Error Takeoff',

  LoadTakeoff = "[Takeoff] Load Takeoff",
  TakeoffLoaded = "[Takeoff] Takeoff Loaded",
  TakeoffRecordsLoaded = "[Takeoff] Takeoff Records Loaded",
  TakeoffLoadError = "[Takeoff] Takeoff Load Error",

  SaveTakeoff = "[Takeoff] Save Takeoff",
  TakeoffSaved = "[Takeoff] Takeoff Saved",
  TakeoffSaveError = "[Takeoff] Takeoff Save Error",

  UpdateTakeoff = "[Takeoff] Update Takeoff",
  TakeoffUpdated = "[Takeoff] Takeoff Updated",

  DeleteTakeoff = "[Takeoff] Delete Takeoff",
  TakeoffDeleted = "[Takeoff] Takeoff Deleted",
  DeleteTakeoffError = "[Takeoff] Takeoff Deleted Error",

  UnloadTakeoff = "[Takeoff]  UnloadTakeoff",

  AddTakeoffCanvasCommand = "[Takeoff] Takeoff Canvas Command Added",
  ClearTakeoffCanvasCommand = "[Takeoff] Takeoff Canvas Command Cleared",

  ChangeTakeoffScale = "[Takeoff] Change Takeoff Scale",

  RunStarted = "[Takeoff] Run Started",
  RunUpdated = "[Takeoff] Run Updated",
  EndRun = "[Takeoff] End Run",
  RunEnded = "[Takeoff] Run Ended",
  RunCancelled = "[Takeoff] Run Cancelled",
  UpdateNewRunQuantity = "[Takeoff] New Run Quantity Updated"
}

export class ApiErrorTakeoff implements Action {
  readonly type = TakeoffActionTypes.ApiErrorTakeoff;
  constructor(public payload: any) {}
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

export class TakeoffLoaded implements Action {
 readonly type = TakeoffActionTypes.TakeoffLoaded;
 constructor(public payload: TakeoffViewModel[]) { }
}

export class TakeoffRecordsLoaded implements Action {
  readonly type = TakeoffActionTypes.TakeoffRecordsLoaded;
  constructor(public payload: TakeoffView) { }
 }

export class SaveTakeoff implements Action {
  readonly type = TakeoffActionTypes.SaveTakeoff;
  constructor( public payload: TakeoffViewModel, public counts: any) {}
}

export class TakeoffSaved implements Action {
  readonly type = TakeoffActionTypes.TakeoffSaved;
  constructor( public payload: TakeoffView, public counts: any) {}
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
  constructor( public payload: TakeoffView ) {}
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

 export class RunStarted implements Action {
  readonly type = TakeoffActionTypes.RunStarted;
  constructor( public takeoff: AuditTrailRecord, public canvasMetrics: CanvasObject[] ) {}
}

export class RunUpdated implements Action {
  readonly type = TakeoffActionTypes.RunUpdated;
  constructor( public takeoff: AuditTrailRecord, public canvasMetrics: CanvasObject[] ) {}
}

export class EndRun implements Action {
  readonly type = TakeoffActionTypes.EndRun;
  constructor( public takeoff: AuditTrailRecord, public canvasMetrics: CanvasObject[] ) {}
}

export class RunEnded implements Action {
  readonly type = TakeoffActionTypes.RunEnded;
  constructor( public generateCommand: boolean ) {}
}

export class RunCancelled implements Action {
  readonly type = TakeoffActionTypes.RunCancelled;
  constructor( public takeoffId: string ) {}
}

export class UpdateNewRunQuantity implements Action {
  readonly type = TakeoffActionTypes.UpdateNewRunQuantity;
  constructor( public quantity: number ) {}
}

export type TakeoffAction = ApiErrorTakeoff |
LoadTakeoff | TakeoffLoaded | TakeoffRecordsLoaded |
TakeoffLoadError | UnloadTakeoff | SaveTakeoff | TakeoffSaved |
DeleteTakeoff | TakeoffDeleted | AddTakeoffCanvasCommand |
ClearTakeoffCanvasCommand | TakeoffUpdated | ChangeTakeoffScale |
RunStarted | RunUpdated | EndRun | RunEnded | RunCancelled | UpdateNewRunQuantity;

export const fromTakeoffActions = {
  ApiErrorTakeoff,
  LoadTakeoff,
  UnloadTakeoff,
  TakeoffLoaded,
  TakeoffRecordsLoaded,
  TakeoffLoadError,
  SaveTakeoff,
  TakeoffSaved,
  AddTakeoffCanvasCommand,
  ClearTakeoffCanvasCommand,
  TakeoffUpdated,
  ChangeTakeoffScale,
  DeleteTakeoff,
  TakeoffDeleted,
  RunStarted,
  RunUpdated,
  EndRun,
  RunEnded,
  RunCancelled,
  UpdateNewRunQuantity
};
