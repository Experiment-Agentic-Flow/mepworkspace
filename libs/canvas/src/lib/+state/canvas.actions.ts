import { Action } from '@ngrx/store';
import { Entity } from './canvas.reducer';

export enum CanvasActionTypes {
  LoadCanvas = '[Canvas] Load Canvas',
  CanvasLoaded = '[Canvas] Canvas Loaded',
  CanvasLoadError = '[Canvas] Canvas Load Error'
}

export class LoadCanvas implements Action {
  readonly type = CanvasActionTypes.LoadCanvas;
}

export class CanvasLoadError implements Action {
  readonly type = CanvasActionTypes.CanvasLoadError;
  constructor(public payload: any) {}
}

export class CanvasLoaded implements Action {
  readonly type = CanvasActionTypes.CanvasLoaded;
  constructor(public payload: Entity[]) {}
}

export type CanvasAction = LoadCanvas | CanvasLoaded | CanvasLoadError;

export const fromCanvasActions = {
  LoadCanvas,
  CanvasLoaded,
  CanvasLoadError
};
