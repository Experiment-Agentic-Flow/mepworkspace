import { Action } from '@ngrx/store';
import {
  TakeoffViewModel,
  TakeoffView,
  TakeoffDeleteRequest,
  AuditTrailRecord,
  CanvasCommand,
  CanvasObject,
  UniqueTakeoffs,
  DrawSelect
} from '@hcworkspace/data-models/estimate-models';

export enum TakeoffActionTypes {
  ApiErrorTakeoff = 'API Error Takeoff',
  LoadTakeoff = '[Takeoff] Load Takeoff',
  TakeoffLoaded = '[Takeoff] Takeoff Loaded',
  TakeoffRecordsLoaded = '[Takeoff] Takeoff Records Loaded',
  TakeoffLoadError = '[Takeoff] Takeoff Load Error',
  SaveTakeoff = '[Takeoff] Save Takeoff',
  TakeoffSaved = '[Takeoff] Takeoff Saved',
  TakeoffSetCustomSize = '[Takeoff] Takeoff Set CustomSize',
  UpdateNewRunSize = '[Takeoff] New Run SizeId Updated',
  TakeoffSaveError = '[Takeoff] Takeoff Save Error',
  UpdateTakeoff = '[Takeoff] Update Takeoff',
  TakeoffUpdated = '[Takeoff] Takeoff Updated',
  DeleteTakeoff = '[Takeoff] Delete Takeoff',
  TakeoffDeleted = '[Takeoff] Takeoff Deleted',
  DeleteTakeoffError = '[Takeoff] Takeoff Deleted Error',
  UnloadTakeoff = '[Takeoff]  UnloadTakeoff',
  AddTakeoffCanvasCommand = '[Takeoff] Takeoff Canvas Command Added',
  ClearTakeoffCanvasCommand = '[Takeoff] Takeoff Canvas Command Cleared',
  ChangeTakeoffScale = '[Takeoff] Change Takeoff Scale',
  CollapseTicksheetPanel = '[Takeoff] Collapse Ticksheet Panel',
  StartNewRun = '[Takeoff] Start New Run',
  NewRunStarted = '[Takeoff] New Run Started',
  UpdateNewRun = '[Takeoff] Update New Run',
  NewRunUpdated = '[Takeoff] New Run Updated',
  EndNewRun = '[Takeoff] End New Run',
  NewRunEnded = '[Takeoff] New Run Ended',
  CancelNewRun = '[Takeoff] Cancel New Run',
  NewRunCancelled = '[Takeoff] New Run Cancelled',
  UpdateNewRunQuantity = '[Takeoff] New Run Quantity Updated',
  LoadUniqueLuckinsTakeoffItems = '[Takeoff] Load Unique Luckins Takeoff Items',
  UniqueLuckinsTakeoffItemsLoaded = '[Takeoff] Unique Luckins Takeoff Items Loaded',
  AddNewLuckinsTakeoffItem = '[Takeoff] Add New Luckins Takeoff Item',
  NewLuckinsTakeoffItemAdded = '[Takeoff] New Luckins Takeoff Item Added',
  UpdateNewRunDrawType ="[Takeoff] New Run Draw type Updated"

}

export class ApiErrorTakeoff implements Action {
  readonly type = TakeoffActionTypes.ApiErrorTakeoff;
  constructor(public payload: any) {}
}

export class LoadTakeoff implements Action {
  readonly type = TakeoffActionTypes.LoadTakeoff;
  constructor(public payload: string) {}
}

export class UnloadTakeoff implements Action {
  readonly type = TakeoffActionTypes.UnloadTakeoff;
}

export class TakeoffLoadError implements Action {
  readonly type = TakeoffActionTypes.TakeoffLoadError;
  constructor(public payload: any) {}
}

export class TakeoffSaveError implements Action {
  readonly type = TakeoffActionTypes.TakeoffSaveError;
  constructor(public payload: any) {}
}

export class TakeoffLoaded implements Action {
  readonly type = TakeoffActionTypes.TakeoffLoaded;
  constructor(public payload: TakeoffViewModel[]) {}
}

export class TakeoffRecordsLoaded implements Action {
  readonly type = TakeoffActionTypes.TakeoffRecordsLoaded;
  constructor(public payload: TakeoffView) {}
}

export class SaveTakeoff implements Action {
  readonly type = TakeoffActionTypes.SaveTakeoff;
  constructor(public payload: TakeoffViewModel, public counts: any) {}
}

export class TakeoffSaved implements Action {
  readonly type = TakeoffActionTypes.TakeoffSaved;
  constructor(public payload: TakeoffView, public counts: any) {}
}

export class TakeoffSetCustomSize implements Action {
  readonly type = TakeoffActionTypes.TakeoffSetCustomSize;
  constructor(public payload: string) {}
}

export class UpdateNewRunSize implements Action {
  readonly type = TakeoffActionTypes.UpdateNewRunSize;
  constructor(public newCustomSize: string) {}
}

export class TakeoffUpdated implements Action {
  readonly type = TakeoffActionTypes.TakeoffUpdated;
  constructor(public payload: TakeoffViewModel[], public counts: any) {}
}

export class DeleteTakeoff implements Action {
  readonly type = TakeoffActionTypes.DeleteTakeoff;
  constructor(public payload: TakeoffDeleteRequest) {}
}

export class TakeoffDeleted implements Action {
  readonly type = TakeoffActionTypes.TakeoffDeleted;
  constructor(public payload: TakeoffView) {}
}

export class DeleteTakeoffError implements Action {
  readonly type = TakeoffActionTypes.DeleteTakeoffError;
  constructor(public payload: any) {}
}

export class AddTakeoffCanvasCommand implements Action {
  readonly type = TakeoffActionTypes.AddTakeoffCanvasCommand;
  constructor(public payload: CanvasCommand) {}
}

export class ClearTakeoffCanvasCommand implements Action {
  readonly type = TakeoffActionTypes.ClearTakeoffCanvasCommand;
  constructor(public payload: string) {}
}

export class ChangeTakeoffScale implements Action {
  readonly type = TakeoffActionTypes.ChangeTakeoffScale;
  constructor(public payload: string, public scale: any) {}
}

export class StartNewRun implements Action {
  readonly type = TakeoffActionTypes.StartNewRun;
  constructor(public drawingId: string, public estimateId, public options: any) {}
}

export class NewRunStarted implements Action {
  readonly type = TakeoffActionTypes.NewRunStarted;
  constructor(public payload: TakeoffViewModel) {}
}

export class UpdateNewRun implements Action {
  readonly type = TakeoffActionTypes.UpdateNewRun;
  constructor(public options: AuditTrailRecord, public canvasMetrics: CanvasObject[]) {}
}

export class NewRunUpdated implements Action {
  readonly type = TakeoffActionTypes.NewRunUpdated;
  constructor(public options: AuditTrailRecord, public canvasMetrics: CanvasObject[], public isUkLicense: boolean) {}
}

export class EndNewRun implements Action {
  readonly type = TakeoffActionTypes.EndNewRun;
  constructor(public autoRun: boolean, public includes: any) {}
}

export class NewRunEnded implements Action {
  readonly type = TakeoffActionTypes.NewRunEnded;
  constructor(public payload: TakeoffView, public generateCommand: boolean, public nextRun: TakeoffViewModel) {}
}

export class CancelNewRun implements Action {
  readonly type = TakeoffActionTypes.CancelNewRun;
  constructor() {}
}

export class NewRunCancelled implements Action {
  readonly type = TakeoffActionTypes.NewRunCancelled;
  constructor() {}
}

export class UpdateNewRunQuantity implements Action {
  readonly type = TakeoffActionTypes.UpdateNewRunQuantity;
  constructor(public quantity: number, public isUkLicense: boolean) {}
}

export class CollapseTicksheetPanel implements Action {
  readonly type = TakeoffActionTypes.CollapseTicksheetPanel;
  constructor(public payload: boolean) {}
}

export class LoadUniqueLuckinsTakeoffItems implements Action {
  readonly type = TakeoffActionTypes.LoadUniqueLuckinsTakeoffItems;
  constructor(public estimateId: string) {}
}

export class UniqueLuckinsTakeoffItemsLoaded implements Action {
  readonly type = TakeoffActionTypes.UniqueLuckinsTakeoffItemsLoaded;
  constructor(public uniqueLuckinsTakeoffItems: UniqueTakeoffs[]) {}
}

export class AddNewLuckinsTakeoffItem implements Action {
  readonly type = TakeoffActionTypes.AddNewLuckinsTakeoffItem;
  constructor(public takeoffItem: UniqueTakeoffs) {}
}

export class NewLuckinsTakeoffItemAdded implements Action {
  readonly type = TakeoffActionTypes.NewLuckinsTakeoffItemAdded;
  constructor(public takeoffItem: UniqueTakeoffs) {}
}

export class UpdateNewRunDrawType  implements Action {
  readonly type = TakeoffActionTypes.UpdateNewRunDrawType ;
  constructor( public drawType: DrawSelect ) {}
}

export type TakeoffAction =
  | ApiErrorTakeoff
  | LoadTakeoff
  | TakeoffLoaded
  | TakeoffRecordsLoaded
  | TakeoffLoadError
  | UnloadTakeoff
  | SaveTakeoff
  | TakeoffSaved
  | TakeoffSetCustomSize
  | UpdateNewRunSize
  | DeleteTakeoff
  | TakeoffDeleted
  | AddTakeoffCanvasCommand
  | ClearTakeoffCanvasCommand
  | TakeoffUpdated
  | ChangeTakeoffScale
  | StartNewRun
  | NewRunStarted
  | UpdateNewRun
  | NewRunUpdated
  | EndNewRun
  | NewRunEnded
  | CancelNewRun
  | NewRunCancelled
  | UpdateNewRunQuantity
  | CollapseTicksheetPanel
  | LoadUniqueLuckinsTakeoffItems
  | UniqueLuckinsTakeoffItemsLoaded
  | AddNewLuckinsTakeoffItem
  | NewLuckinsTakeoffItemAdded
  | UpdateNewRunDrawType;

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
  StartNewRun: StartNewRun,
  NewRunStarted: NewRunStarted,
  UpdateNewRun: UpdateNewRun,
  NewRunUpdated: NewRunUpdated,
  EndNewRun: EndNewRun,
  NewRunEnded: NewRunEnded,
  CancelNewRun: CancelNewRun,
  NewRunCancelled: NewRunCancelled,
  UpdateNewRunQuantity,
  CollapseTicksheetPanel,
  LoadUniqueLuckinsTakeoffItems,
  UniqueLuckinsTakeoffItemsLoaded,
  AddNewLuckinsTakeoffItem,
  NewLuckinsTakeoffItemAdded,
  UpdateNewRunDrawType
};
