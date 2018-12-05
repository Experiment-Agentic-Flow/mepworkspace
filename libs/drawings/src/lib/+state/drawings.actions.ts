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
  DeleteDrawing = '[Drawings] Delete Drawing',
  DrawingDeleted = '[Drawings] Drawing Deleted',
  DeleteDrawingError = '[Drawings] Delete Drawing Error',
  
  DeleteDrawingSuccess = '[Drawings] Delete Drawing Success',
  EditDrawingName = '[Drawings] Edit Drawing Name',
  EditDrawingNameSuccess= '[Drawings] Edit Drawing Name Success',
  EditDrawingNameError = '[Drawings] Revert Drawing Error',
  
}

export class LoadDrawings implements Action {
  readonly type = DrawingsActionTypes.LoadDrawings;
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

export class EditDrawingNameSuccess implements Action {
  readonly type= DrawingsActionTypes.EditDrawingNameSuccess;
}
export type DrawingsAction =
  | LoadDrawings
  | DrawingsLoaded
  | DrawingsLoadError
  | ConvertDrawing
  | ConvertDrawingError
  | SelectDrawing
  | ClearSelectedDrawing
  | DeleteDrawing
  | DeleteDrawingSuccess // no DeleteDrawingError as we just reload the list of drawings on error
  | EditDrawingName 
  | EditDrawingNameError
  | EditDrawingNameSuccess;

export const fromDrawingsActions = {
  LoadDrawings,
  ConvertDrawing,
  ConvertDrawingError,
  DrawingsLoaded,
  DrawingsLoadError,
  SelectDrawing,
  ClearSelectedDrawing,
  DeleteDrawing,
  DeleteDrawingSuccess,
  EditDrawingName,
  EditDrawingNameError,
  EditDrawingNameSuccess
};
