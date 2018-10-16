import { Action } from '@ngrx/store';
import { Drawing } from './drawings.reducer';

export enum DrawingsActionTypes {
  LoadDrawings = '[Drawings] Load Drawings',
  DrawingsLoaded = '[Drawings] Drawings Loaded',
  DrawingsLoadError = '[Drawings] Drawings Load Error'
}

export class LoadDrawings implements Action {
  readonly type = DrawingsActionTypes.LoadDrawings;
  constructor(public payload: string) {}
}

export class DrawingsLoadError implements Action {
  readonly type = DrawingsActionTypes.DrawingsLoadError;
  constructor(public payload: any) {}
}

export class DrawingsLoaded implements Action {
  readonly type = DrawingsActionTypes.DrawingsLoaded;
  constructor(public payload: Drawing[]) {}
}

export type DrawingsAction = LoadDrawings | DrawingsLoaded | DrawingsLoadError;

export const fromDrawingsActions = {
  LoadDrawings,
  DrawingsLoaded,
  DrawingsLoadError
};
