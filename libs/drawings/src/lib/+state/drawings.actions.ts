import { Action } from '@ngrx/store';
import { Drawing } from './drawings.reducer';

export enum DrawingsActionTypes {
  LoadDrawings = '[Drawings] Load Drawings',
  ConvertDrawing = '[Drawings] Convert Drawing',
  DrawingLoaded = '[Drawings] Drawing Loaded',
  DrawingsLoaded = '[Drawings] Drawings Loaded',
  DrawingsLoadError = '[Drawings] Drawings Load Error'
}

export class LoadDrawings implements Action {
  readonly type = DrawingsActionTypes.LoadDrawings;
}

export class ConvertDrawing implements Action {
  readonly type = DrawingsActionTypes.ConvertDrawing;
  constructor(public drawingId: string) {}
}

export class DrawingsLoadError implements Action {
  readonly type = DrawingsActionTypes.DrawingsLoadError;
  constructor(public payload: any) {}
}

export class DrawingLoaded implements Action {
  readonly type = DrawingsActionTypes.DrawingLoaded;
  constructor(public drawing: Drawing) {}
}

export class DrawingsLoaded implements Action {
  readonly type = DrawingsActionTypes.DrawingsLoaded;
  constructor(public payload: Drawing[]) {}
}

export type DrawingsAction = LoadDrawings | DrawingLoaded | DrawingsLoaded | DrawingsLoadError;

export const fromDrawingsActions = {
  LoadDrawings,
  ConvertDrawing,
  DrawingLoaded,
  DrawingsLoaded,
  DrawingsLoadError
};
