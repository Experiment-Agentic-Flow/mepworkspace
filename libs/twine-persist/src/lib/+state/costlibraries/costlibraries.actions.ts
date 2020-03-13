import { Action } from '@ngrx/store';
import { CostLibrary, LibraryForSpreadsheet } from './costlibraries.reducer';
import { JsonPatch } from '../../CrudService';
import { LibraryDataDto } from 'apps/twineui/src/app/dto/librarydata';

export enum CostLibrariesActionTypes {
  LoadCostLibraries = '[Costlibraries] Load Costlibraries',
  CostLibrariesLoaded = '[Costlibraries] Costlibraries Loaded',
  CostLibrariesLoadError = '[Costlibraries] Costlibraries Load Error',

  CreateCostLibrary = '[CostLibraries] Create CostLibrary',
  CostLibraryCreated = '[CostLibraries] CostLibrary Created',
  CostLibraryCreateError = '[CostLibraries] CostLibrary Create Error',

  GetLibraryForSpreadsheet = '[CostLibraries] Get Library For Spreadsheet',
  GotLibraryForSpreadsheet = '[CostLibraries] Got Library For Spreadsheet',
  GetLibraryForSpreadsheetError = '[CostLibraries] Library For Spreadsheet Error',

  DeleteCostLibrary = '[CostLibraries] Delete CostLibrary',
  CostLibraryDeleted = '[CostLibraries] CostLibrary Deleted',
  CostLibraryDeleteError = '[CostLibraries] CostLibrary Delete Error',

  UpdateCostLibrary = '[CostLibraries] Update CostLibrary',
  CostLibraryUpdated = '[CostLibraries] CostLibrary Updated',
  CostLibraryUpdateError = '[CostLibraries] CostLibrary Update Error',

  LoadCostLibrariesWithCostCenters = '[Costlibraries] Load Costlibraries With Cost Centers',
  CostLibrariesLoadedWithCostCenters = '[Costlibraries] Costlibraries With Cost Centers Loaded',
  CostLibrariesLoadErrorWithCostCenters = '[Costlibraries] Costlibraries With Cost Centers Load Error',
}

export class LoadCostLibraries implements Action {
  readonly type = CostLibrariesActionTypes.LoadCostLibraries;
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
  constructor(public payload: any) {}
}

export class CostLibraryCreateError implements Action {
  readonly type = CostLibrariesActionTypes.CostLibraryCreateError;
  constructor(public payload: any) {}
}

export class CostLibraryCreated implements Action {
  readonly type = CostLibrariesActionTypes.CostLibraryCreated;
  constructor(public payload: any) {}
}

export class GetLibraryForSpreadsheet implements Action {
  readonly type = CostLibrariesActionTypes.GetLibraryForSpreadsheet;
  constructor(public payload: string) {}
}

export class GotLibraryForSpreadsheet implements Action {
  readonly type = CostLibrariesActionTypes.GotLibraryForSpreadsheet;
  constructor(public payload: LibraryDataDto) {}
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
  constructor(public id: string, public patch: JsonPatch) {}
}

export class CostLibraryUpdateError implements Action {
  readonly type = CostLibrariesActionTypes.CostLibraryDeleteError;
  constructor(public payload: any) {}
}

export class CostLibraryUpdated implements Action {
  readonly type = CostLibrariesActionTypes.CostLibraryUpdated;
}

export class LoadCostLibrariesWithCostCenters implements Action {
  readonly type = CostLibrariesActionTypes.LoadCostLibrariesWithCostCenters;
}

export class CostLibrariesLoadErrorWithCostCenters implements Action {
  readonly type = CostLibrariesActionTypes.CostLibrariesLoadErrorWithCostCenters;
  constructor(public payload: any) {}
}

export class CostLibrariesLoadedWithCostCenters implements Action {
  readonly type = CostLibrariesActionTypes.CostLibrariesLoadedWithCostCenters;
  constructor(public payload: CostLibrary[]) {}
}
export type CostLibrariesAction =
  | LoadCostLibraries
  | CostLibrariesLoaded
  | CostLibrariesLoadError
  | CreateCostLibrary
  | CostLibraryCreated
  | CostLibraryCreateError
  | CostLibraryCreated
  | CostLibraryCreateError
  | GetLibraryForSpreadsheet
  | GotLibraryForSpreadsheet
  | GetLibraryForSpreadsheetError
  | DeleteCostLibrary
  | CostLibraryDeleted
  | CostLibraryDeleteError
  | UpdateCostLibrary
  | CostLibraryUpdated
  | CostLibraryUpdateError
  | LoadCostLibrariesWithCostCenters
  | CostLibrariesLoadedWithCostCenters
  | CostLibrariesLoadErrorWithCostCenters;

export const fromCostlibrariesActions = {
  LoadCostLibraries,
  CostLibrariesLoaded,
  CostLibrariesLoadError,
  CreateCostLibrary,
  CostLibraryCreateError,
  CostLibraryCreated,
  LoadCostLibrariesWithCostCenters,
  CostLibrariesLoadedWithCostCenters,
  CostLibrariesLoadErrorWithCostCenters
};
