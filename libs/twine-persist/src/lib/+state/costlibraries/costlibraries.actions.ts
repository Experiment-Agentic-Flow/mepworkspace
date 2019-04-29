import { Action } from '@ngrx/store';
import { CostLibrary } from './costlibraries.reducer';

export enum CostLibrariesActionTypes {
  LoadCostlibraries = '[Costlibraries] Load Costlibraries',
  CostlibrariesLoaded = '[Costlibraries] Costlibraries Loaded',
  CostlibrariesLoadError = '[Costlibraries] Costlibraries Load Error',

  CreateCostLibrary = '[Costlibraries] Create CostLibrary',
  CostLibraryCreated = '[Costlibraries] CostLibrary Created',
  CostLibraryCreateError = '[Costlibraries] CostLibrary Create Error'
}

export class LoadCostLibraries implements Action {
  readonly type = CostLibrariesActionTypes.LoadCostlibraries;
}

export class CostLibrariesLoadError implements Action {
  readonly type = CostLibrariesActionTypes.CostlibrariesLoadError;
  constructor(public payload: any) {}
}

export class CostLibrariesLoaded implements Action {
  readonly type = CostLibrariesActionTypes.CostlibrariesLoaded;
  constructor(public payload: CostLibrary[]) {}
}

export class CreateCostLibrary implements Action {
  readonly type = CostLibrariesActionTypes.CreateCostLibrary;
  constructor(public payload: CostLibrary) {}
}

export class CostLibraryCreateError implements Action {
  readonly type = CostLibrariesActionTypes.CostLibraryCreateError;
  constructor(public payload: any) {}
}

export class CostLibraryCreated implements Action {
  readonly type = CostLibrariesActionTypes.CostLibraryCreated;
  constructor(public payload: CostLibrary) {}
}

export type CostLibrariesAction =
  | LoadCostLibraries
  | CostLibrariesLoaded
  | CostLibrariesLoadError
  | CreateCostLibrary
  | CostLibraryCreateError
  | CostLibraryCreated;

export const fromCostLibrariesActions = {
  LoadCostLibraries: LoadCostLibraries,
  CostLibrariesLoaded: CostLibrariesLoaded,
  CostLibrariesLoadError: CostLibrariesLoadError,
  CreateCostLibrary,
  CostLibraryCreateError,
  CostLibraryCreated
};
