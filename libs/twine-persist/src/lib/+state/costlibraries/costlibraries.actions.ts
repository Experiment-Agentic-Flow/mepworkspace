import { Action } from '@ngrx/store';
import { CostLibrary } from './costlibraries.reducer';

export enum CostLibrariesActionTypes {
  LoadCostlibraries = '[CostLibraries] Load CostLibraries',
  CostLibrariesLoaded = '[CostLibraries] CostLibraries Loaded',
  CostLibrariesLoadError = '[CostLibraries] CostLibraries Load Error',

  CreateCostLibrary = '[CostLibraries] Create CostLibrary',
  CostLibraryCreated = '[CostLibraries] CostLibrary Created',
  CostLibraryCreateError = '[CostLibraries] CostLibrary Create Error',

  CostLibrarySelected = '[CostLibraries] CostLibrary Selected'
}

export class LoadCostLibraries implements Action {
  readonly type = CostLibrariesActionTypes.LoadCostlibraries;
}

export class CostLibrariesLoadError implements Action {
  readonly type = CostLibrariesActionTypes.CostLibrariesLoadError;
  constructor(public payload: any) {}
}

export class CostLibrariesLoaded implements Action {
  readonly type = CostLibrariesActionTypes.CostLibrariesLoaded;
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

export class CostLibrarySelected implements Action {
  readonly type = CostLibrariesActionTypes.CostLibrarySelected;
  constructor(public id: string) {}
}

export type CostLibrariesAction =
  | LoadCostLibraries
  | CostLibrariesLoaded
  | CostLibrariesLoadError
  | CreateCostLibrary
  | CostLibraryCreateError
  | CostLibraryCreated
  | CostLibrarySelected;

export const fromCostLibrariesActions = {
  LoadCostLibraries,
  CostLibrariesLoaded,
  CostLibrariesLoadError,
  CreateCostLibrary,
  CostLibraryCreateError,
  CostLibraryCreated,
  //CostLibrarySelected
};
