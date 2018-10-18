import { Action } from '@ngrx/store';
import { Drawing } from './drawings.reducer';

export enum DrawingsActionTypes {
  LoadDrawings = '[Drawings] Load Drawings',
  ConvertDrawing = '[Drawings] Convert Drawing',
  ConvertDrawingError = '[Drawings] Convert Drawing Error',
  DrawingLoaded = '[Drawings] Drawing Loaded',
  DrawingsLoaded = '[Drawings] Drawings Loaded',
  DrawingsLoadError = '[Drawings] Drawings Load Error'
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

export type DrawingsAction = LoadDrawings | DrawingsLoaded | DrawingsLoadError | ConvertDrawing | ConvertDrawingError;

export const fromDrawingsActions = {
  LoadDrawings,
  ConvertDrawing,
  ConvertDrawingError,
  DrawingsLoaded,
  DrawingsLoadError
};
