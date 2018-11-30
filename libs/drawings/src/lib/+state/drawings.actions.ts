import { Action } from '@ngrx/store';
import { Drawing } from './drawings.reducer';

export enum DrawingsActionTypes {
  LoadDrawings = '[Drawings] Load Drawings',
  ConvertDrawing = '[Drawings] Convert Drawing',
  ConvertDrawingError = '[Drawings] Convert Drawing Error',
  DrawingLoaded = '[Drawings] Drawing Loaded',
  DrawingsLoaded = '[Drawings] Drawings Loaded',
  DrawingsLoadError = '[Drawings] Drawings Load Error',
  SelectDrawing = '[Drawings] Select Drawing',
  ClearSelectedDrawing = '[Drawings] Clear Selected Drawing',
  EditDrawingName = '[Drawings] Edit Drawing Name',
  RevertDrawingName = '[Drawings] Revert Drawing Name'
}

export class LoadDrawings implements Action {
  readonly type = DrawingsActionTypes.LoadDrawings;
  constructor(public estimateId: string) {}
}

export class ConvertDrawing implements Action {
  readonly type = DrawingsActionTypes.ConvertDrawing;
  constructor(public drawingId: string, public filename: string) {}
}

export class ConvertDrawingError implements Action {
  readonly type = DrawingsActionTypes.ConvertDrawingError;
  constructor(public error) {}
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

export class EditDrawingName implements Action {
  readonly type = DrawingsActionTypes.EditDrawingName;
  constructor(public drawingId: string, public newName: string, public oldName: string) {}
}

export class RevertDrawingName implements Action {
  readonly type = DrawingsActionTypes.RevertDrawingName;
  constructor(public drawingId: string, public oldName: string) {}
}

export type DrawingsAction = LoadDrawings | DrawingsLoaded | DrawingsLoadError
  | ConvertDrawing | ConvertDrawingError | SelectDrawing | ClearSelectedDrawing
  | EditDrawingName | RevertDrawingName;

export const fromDrawingsActions = {
  LoadDrawings,
  ConvertDrawing,
  ConvertDrawingError,
  DrawingsLoaded,
  DrawingsLoadError,
  SelectDrawing,
  ClearSelectedDrawing,
  EditDrawingName,
  RevertDrawingName
};
