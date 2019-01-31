import { Action } from '@ngrx/store';
import { Scale } from '../models/scale-model';
import { Drawing } from '../models/drawing-model';
import { UnitOfMeasure } from '../models/uom-model';

export abstract class EditAction<T> implements Action
{
  abstract readonly type: string;
  constructor(public id: string, public newValue: T, public oldValue: T) {}
}
export abstract class EditActionSuccess implements Action
{
  abstract readonly type: string;
  constructor(public id: string) {}
}
export abstract class EditActionError<T> implements Action
{
  abstract readonly type: string;
  constructor(public id: string, public oldValue: T) {}
}

export enum DrawingsActionTypes {
  // This action is dispatched by ngrx on boostrap
  EffectsInit = '@ngrx/effects/init',
  LoadDrawings = '[Drawings] Load Drawings',
  ConvertDrawing = '[Drawings] Convert Drawing',
  ConvertDrawingError = '[Drawings] Convert Drawing Error',
  ConvertDrawingSuccess = '[Drawings] Convert Drawing Success',
  DrawingLoaded = '[Drawings] Drawing Loaded',
  DrawingsLoaded = '[Drawings] Drawings Loaded',
  DrawingsLoadError = '[Drawings] Drawings Load Error',
  SelectDrawing = '[Drawings] Select Drawing',
  ClearSelectedDrawing = '[Drawings] Clear Selected Drawing',
  DeleteDrawing = '[Drawings] Delete Drawing',
  DrawingDeleted = '[Drawings] Drawing Deleted',
  DeleteDrawingError = '[Drawings] Delete Drawing Error',
  DeleteDrawingSuccess = '[Drawings] Delete Drawing Success',
  EditDrawingName = '[Drawings] Edit Drawing Name',
  EditDrawingNameError = '[Drawings] Edit Drawing Name Error',
  EditDrawingScale = '[Drawings] Edit Drawing Scale',
  EditDrawingScaleError = '[Drawings] Revert Drawing Scale Error',
  EditDrawingOrder = '[Drawings] Edit Drawing Order',
  EditDrawingOrderError = '[Drawings] Edit Drawing Order Error',

  // Drawing Scales TODO verify this goes here and not somewhere else
  LoadDrawingScales = '[Drawing Scales] Load Scales',
  DrawingScalesLoaded = '[Drawing Scales] Scales Loaded',
  DrawingScalesLoadError = '[Drawing Scales] Scales Load Error',
  SelectDrawingScale = '[Drawing Scales] Select Drawing Scale',
  SetCalibratedDrawingScale = '[Drawing Scales] Calibrated Drawing Scale Set',

  // Drawing Scales TODO verify this goes here and not somewhere else
  LoadUnitsOfMeasurement = '[Drawing UoM] Load UoM',
  UnitsOfMeasurementLoaded = '[Drawing UoM] UoM Loaded',
  UnitsOfMeasurementLoadError = '[Drawing UoM] UoM Load Error',
  SelectUnitOfMeasurement = '[Drawing UoM] Select UoM'
}

// This action is dispatched by ngrx on boostrap
export class EffectsInit implements Action {
  readonly type = DrawingsActionTypes.EffectsInit;
}

export class LoadDrawings implements Action {
  readonly type = DrawingsActionTypes.LoadDrawings;
}

export class ConvertDrawing implements Action {
  readonly type = DrawingsActionTypes.ConvertDrawing;
  constructor(public drawingId: string, public filename: string, public estimateId?: string) {}
}

export class ConvertDrawingSuccess implements Action {
  readonly type = DrawingsActionTypes.ConvertDrawingSuccess;
  constructor(public drawingId) {}
}

export class ConvertDrawingError implements Action {
  readonly type = DrawingsActionTypes.ConvertDrawingError;
  constructor(public error, public drawingId) {}
}

export class DrawingsLoadError implements Action {
  readonly type = DrawingsActionTypes.DrawingsLoadError;
  constructor(public payload: any) {}
}

export class DrawingsLoaded implements Action {
  readonly type = DrawingsActionTypes.DrawingsLoaded;
  constructor(public payload: Drawing[]) {}
}

export class SelectDrawing implements Action {
  readonly type = DrawingsActionTypes.SelectDrawing;
  constructor(public drawingId: string) {}
}

export class ClearSelectedDrawing implements Action {
  readonly type = DrawingsActionTypes.ClearSelectedDrawing;
  constructor() {}
}

export class DeleteDrawing implements Action {
  readonly type = DrawingsActionTypes.DeleteDrawing;
  constructor(public drawingId: string) {}
}

export class DeleteDrawingSuccess implements Action {
  readonly type= DrawingsActionTypes.DeleteDrawingSuccess;

}

export class EditDrawingName implements Action {
  readonly type = DrawingsActionTypes.EditDrawingName;
  constructor(public drawingId: string, public newName: string, public oldName: string) {}
}

export class EditDrawingNameError implements Action {
  readonly type = DrawingsActionTypes.EditDrawingNameError;
  constructor(public drawingId: string, public oldName: string) {}
}

export class EditDrawingOrder extends EditAction<string> {
  readonly type = DrawingsActionTypes.EditDrawingOrder;
}

export class EditDrawingOrderError extends EditActionError<string> {
  readonly type = DrawingsActionTypes.EditDrawingOrderError;
}


//TODO verify that drawing scales should be included with drawings or placed somewhere else...
export class EditDrawingScale implements Action {
  readonly type = DrawingsActionTypes.EditDrawingScale;
  constructor(public drawingId: string, public newScale: any, public oldScale: any) {}
}

export class EditDrawingScaleError implements Action {
  readonly type = DrawingsActionTypes.EditDrawingScaleError;
  constructor(public drawingId: string, public oldScale: any) {}
}

export class LoadDrawingScales implements Action {
  readonly type = DrawingsActionTypes.LoadDrawingScales;
  constructor() {}
}

export class DrawingScalesLoaded implements Action {
  readonly type = DrawingsActionTypes.DrawingScalesLoaded;
  constructor(public payload: Scale[]) {}
}

export class DrawingScalesLoadError implements Action {
  readonly type = DrawingsActionTypes.DrawingScalesLoadError;
  constructor(public payload: any) {}
}

export class SelectDrawingScale implements Action {
  readonly type = DrawingsActionTypes.SelectDrawingScale;
  constructor(public scaleId: string) {}
}

export class SetCalibratedDrawingScale implements Action {
  readonly type = DrawingsActionTypes.SetCalibratedDrawingScale;
  constructor(public calibratedScale: Scale) {}
}

//TODO verify that units of measurement should be included with drawings or placed somewhere else...
export class LoadUnitsOfMeasurement implements Action {
  readonly type = DrawingsActionTypes.LoadUnitsOfMeasurement;
  constructor() {}
}

export class UnitsOfMeasurementLoaded implements Action {
  readonly type = DrawingsActionTypes.UnitsOfMeasurementLoaded;
  constructor(public payload: UnitOfMeasure[]) {}
}

export class UnitsOfMeasurementLoadError implements Action {
  readonly type = DrawingsActionTypes.UnitsOfMeasurementLoadError;
  constructor(public payload: any) {}
}

export class SelectUnitOfMeasurement implements Action {
  readonly type = DrawingsActionTypes.SelectUnitOfMeasurement;
  constructor(public scaleId: string) {}
}

export type DrawingsAction =
  EffectsInit | LoadDrawings | DrawingsLoaded | DrawingsLoadError
  | ConvertDrawing | ConvertDrawingError | ConvertDrawingSuccess
  | SelectDrawing | ClearSelectedDrawing
  | DeleteDrawing | DeleteDrawingSuccess
  | EditDrawingName | EditDrawingNameError
  | EditDrawingOrder | EditDrawingOrderError
  | EditDrawingScale | EditDrawingScaleError
  | LoadDrawingScales | DrawingScalesLoaded | DrawingScalesLoadError | SelectDrawingScale
  | LoadUnitsOfMeasurement | UnitsOfMeasurementLoaded | UnitsOfMeasurementLoadError | SelectUnitOfMeasurement | SetCalibratedDrawingScale;

export const fromDrawingsActions = {
  LoadDrawings,

  ConvertDrawing,
  ConvertDrawingError,
  ConvertDrawingSuccess,

  DrawingsLoaded,
  DrawingsLoadError,

  SelectDrawing,
  ClearSelectedDrawing,

  DeleteDrawing,
  DeleteDrawingSuccess,

  EditDrawingName,
  EditDrawingNameError,

  EditDrawingOrder,
  EditDrawingOrderError,
  
  EditDrawingScale,
  EditDrawingScaleError,
  LoadDrawingScales,
  DrawingScalesLoaded,
  DrawingScalesLoadError,
  SelectDrawingScale,
  SetCalibratedDrawingScale,

  LoadUnitsOfMeasurement,
  UnitsOfMeasurementLoaded,
  UnitsOfMeasurementLoadError,
  SelectUnitOfMeasurement
};
