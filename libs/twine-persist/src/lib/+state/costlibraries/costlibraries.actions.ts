import { Action } from '@ngrx/store';
import { CostLibrary } from './costlibraries.reducer';

export enum CostlibrariesActionTypes {
  LoadCostlibraries = '[Costlibraries] Load Costlibraries',
  CostlibrariesLoaded = '[Costlibraries] Costlibraries Loaded',
  CostlibrariesLoadError = '[Costlibraries] Costlibraries Load Error',

  CreateCostLibrary = '[Costlibraries] Create CostLibrary',
  CostLibraryCreated = '[Costlibraries] CostLibrary Created',
  CostLibraryCreateError = '[Costlibraries] CostLibrary Create Error'
}

export class LoadCostlibraries implements Action {
  readonly type = CostlibrariesActionTypes.LoadCostlibraries;
}

export class CostlibrariesLoadError implements Action {
  readonly type = CostlibrariesActionTypes.CostlibrariesLoadError;
  constructor(public payload: any) {}
}

export class CostlibrariesLoaded implements Action {
  readonly type = CostlibrariesActionTypes.CostlibrariesLoaded;
  constructor(public payload: CostLibrary[]) {}
}

export class CreateCostLibrary implements Action {
  readonly type = CostlibrariesActionTypes.CreateCostLibrary;
  constructor(public payload: CostLibrary) {}
}

export class CostLibraryCreateError implements Action {
  readonly type = CostlibrariesActionTypes.CostLibraryCreateError;
  constructor(public payload: any) {}
}

export class CostLibraryCreated implements Action {
  readonly type = CostlibrariesActionTypes.CostLibraryCreated;
  constructor(public payload: CostLibrary) {}
}

export type CostlibrariesAction =
  | LoadCostlibraries
  | CostlibrariesLoaded
  | CostlibrariesLoadError
  | CreateCostLibrary
  | CostLibraryCreateError
  | CostLibraryCreated;

export const fromCostlibrariesActions = {
  LoadCostlibraries,
  CostlibrariesLoaded,
  CostlibrariesLoadError,
  CreateCostLibrary,
  CostLibraryCreateError,
  CostLibraryCreated
};
