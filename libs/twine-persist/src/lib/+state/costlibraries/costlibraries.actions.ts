import { Action } from '@ngrx/store';
import { CostLibrary, LibraryForSpreadsheet } from './costlibraries.reducer';
import { CostLibraryCreateDto } from '@hcworkspace/twine-persist';

export enum CostLibrariesActionTypes {
  LoadCostlibraries = '[CostLibraries] Load CostLibraries',
  CostLibrariesLoaded = '[CostLibraries] CostLibraries Loaded',
  CostLibrariesLoadError = '[CostLibraries] CostLibraries Load Error',

  CreateCostLibrary = '[CostLibraries] Create CostLibrary',
  CostLibraryCreated = '[CostLibraries] CostLibrary Created',
  CostLibraryCreateError = '[CostLibraries] CostLibrary Create Error',

  CostLibrarySelected = '[CostLibraries] CostLibrary Selected',
  GetLibraryForSpreadsheet = '[CostLibraries] Get Library For Spreadsheet',
  GotLibraryForSpreadsheet = '[CostLibraries] Got Library For Spreadsheet',
  GetLibraryForSpreadsheetError = '[CostLibraries] Library For Spreadsheet Error',

  DeleteCostLibrary = '[CostLibraries] Delete CostLibrary',
  CostLibraryDeleted = '[CostLibraries] CostLibrary Deleted',
  CostLibraryDeleteError = '[CostLibraries] CostLibrary Delete Error',

  UpdateCostLibrary = '[CostLibraries] Update CostLibrary',
  CostLibraryUpdated = '[CostLibraries] CostLibrary Updated',
  CostLibraryUpdateError = '[CostLibraries] CostLibrary Update Error'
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
  constructor(public payload: CostLibraryCreateDto) {}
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

export class GetLibraryForSpreadsheet implements Action {
  readonly type = CostLibrariesActionTypes.GetLibraryForSpreadsheet;
  constructor(public payload: string) {}
}

export class GotLibraryForSpreadsheet implements Action {
  readonly type = CostLibrariesActionTypes.GotLibraryForSpreadsheet;
  constructor(public payload: LibraryForSpreadsheet) {}
}

export class GetLibraryForSpreadsheetError implements Action {
  readonly type = CostLibrariesActionTypes.GetLibraryForSpreadsheetError;
  constructor(public payload: any) {}
}

export class DeleteCostLibrary implements Action {
  readonly type = CostLibrariesActionTypes.DeleteCostLibrary;
  constructor(public id: string) {}
}

export class CostLibraryDeleted implements Action {
  readonly type = CostLibrariesActionTypes.CostLibraryDeleted;
  constructor(public id: string) {}
}

export class CostLibraryDeleteError implements Action {
  readonly type = CostLibrariesActionTypes.CostLibraryDeleteError;
  constructor(public payload: any) {}
}

export class UpdateCostLibrary implements Action {
  readonly type = CostLibrariesActionTypes.UpdateCostLibrary;
  constructor(public payload: CostLibrary) {}
}

export class CostLibraryUpdateError implements Action {
  readonly type = CostLibrariesActionTypes.CostLibraryDeleteError;
  constructor(public payload: any) {}
}


export class CostLibraryUpdated implements Action {
  readonly type = CostLibrariesActionTypes.CostLibraryUpdated;
}

export type CostLibrariesAction =
  | LoadCostLibraries
  | CostLibrariesLoaded
  | CostLibrariesLoadError
  | CreateCostLibrary
  | CostLibraryCreated
  | CostLibraryCreateError
  | CostLibrarySelected
  | GetLibraryForSpreadsheet
  | GotLibraryForSpreadsheet
  | GetLibraryForSpreadsheetError
  | DeleteCostLibrary
  | CostLibraryDeleted
  | CostLibraryDeleteError
  | UpdateCostLibrary
  | CostLibraryUpdated
  | CostLibraryUpdateError;

export const fromCostLibrariesActions = {
  LoadCostLibraries,
  CostLibrariesLoaded,
  CostLibrariesLoadError,
  CreateCostLibrary,
  CostLibraryCreateError,
  CostLibraryCreated
};
