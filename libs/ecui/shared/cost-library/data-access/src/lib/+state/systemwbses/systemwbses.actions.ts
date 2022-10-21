import { Action } from '@ngrx/store';
import { WbsTypeDto } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { JsonPatch } from '@hcworkspace/ecui/twine-persist';

export enum SystemwbsesActionTypes {
  LoadSystemwbses = '[Systemwbses] Load Systemwbses',
  SystemwbsesLoaded = '[Systemwbses] Systemwbses Loaded',
  SystemwbsesLoadError = '[Systemwbses] Systemwbses Load Error',

  CreateWbsType = '[Wbses] Create Wbses',
  WbsTypeCreateError = '[Wbses] Wbses Create Error',
  WbsTypesSelected = '[Wbs]WbsTypes Selected',
  SelectWbsTypes ='[Wbs]Select WbsTypes',
  ClearSelectedWbsTypes = '[Wbs] Clear Selected WbsTypes',
  ClearWbsTypeError ='[Wbs] Clear WbsType Error',
  ClearDeletedWbsType = '[Wbs] Clear Deleted WbsType',

  UpdateWbsType = '[Wbs] Update WbsType',
  WbsTypeUpdated = '[Wbs] Wbstype Updated',
  WbsTypeUpdateError = '[Wbs] WbsType Update Error',
  ClearWbsTypeUpdateError ='[Wbs] Clear WbsType Update Error',

  DeleteWbsType = '[Wbs] Delete WbsType',
  WbsTypeDeleted = '[Wbs] WbsType Deleted',
  WbsTypeDeleteError = '[Wbs] WbsType Delete Error',
  ClearUpdatedWbsType = '[Wbs] Clear Updated WbsType',
  ClearSystemwbsesState = '[SystemWbses] Clear Systemwbses State',

  ImportItems = '[SystemWbses] Import Items',
  ItemsImported = '[SystemWbses] Items Imported',
  ItemsImportError = '[SystemWbses] Items Import Error',
  ClearImportedItems = '[SystemWbses] Clear Imported Items',
}

export class LoadSystemwbses implements Action {
  readonly type = SystemwbsesActionTypes.LoadSystemwbses;
  constructor(public payload: string = 'parent') {}
}

export class SystemwbsesLoadError implements Action {
  readonly type = SystemwbsesActionTypes.SystemwbsesLoadError;
  constructor(public payload: any) {}
}

export class SystemwbsesLoaded implements Action {
  readonly type = SystemwbsesActionTypes.SystemwbsesLoaded;
  constructor(public payload: any[]) {}
}

export class CreateWbsType implements Action {
  readonly type = SystemwbsesActionTypes.CreateWbsType;
  constructor(public payload: WbsTypeDto[]) {}
}

export class WbsTypeCreateError implements Action {
  readonly type = SystemwbsesActionTypes.WbsTypeCreateError;
  constructor(public payload: any) {}
}

export class WbsTypesSelected implements Action {
  readonly type = SystemwbsesActionTypes.WbsTypesSelected;
  constructor(public payload: any[]) {}
}

export class UpdateWbsType implements Action {
  readonly type = SystemwbsesActionTypes.UpdateWbsType;
  constructor(public id: string, public patch: JsonPatch) {}
}

export class WbsTypeUpdateError implements Action {
  readonly type = SystemwbsesActionTypes.WbsTypeUpdateError;
  constructor(public payload: any) {}
}

export class WbsTypeUpdated implements Action {
  readonly type = SystemwbsesActionTypes.WbsTypeUpdated;
  constructor(public payload: WbsTypeDto){}
}

export class SelectWbsTypes implements Action{
  readonly type = SystemwbsesActionTypes.SelectWbsTypes;
  constructor(public payload: string) {}
}

export class ClearSelectedWbsTypes implements Action{
  readonly type = SystemwbsesActionTypes.ClearSelectedWbsTypes;
}

export class DeleteWbsType implements Action {
  readonly type = SystemwbsesActionTypes.DeleteWbsType;
  constructor(public id: string) {}
}

export class WbsTypeDeleted implements Action {
  readonly type = SystemwbsesActionTypes.WbsTypeDeleted;
  constructor(public id: string) {}
}

export class WbsTypeDeleteError implements Action {
  readonly type = SystemwbsesActionTypes.WbsTypeDeleteError;
  constructor(public payload: any) {}
}

export class ClearWbsTypeError implements Action {
  readonly type = SystemwbsesActionTypes.ClearWbsTypeError;
}

export class ClearDeletedWbsType implements Action {
  readonly type = SystemwbsesActionTypes.ClearDeletedWbsType;
}

export class ClearUpdatedWbsType implements Action {
  readonly type = SystemwbsesActionTypes.ClearUpdatedWbsType;
}

export class ClearWbsTypeUpdateError implements Action {
  readonly type = SystemwbsesActionTypes.ClearWbsTypeUpdateError;
}

export class ClearSystemwbsesState implements Action {
  readonly type = SystemwbsesActionTypes.ClearSystemwbsesState;
}

export class ImportItems implements Action {
  readonly type = SystemwbsesActionTypes.ImportItems;
  constructor(public rootWorkBreakDownTypeId: string , public payload: FormData) {}
}

export class ItemsImported implements Action {
  readonly type = SystemwbsesActionTypes.ItemsImported;
  constructor(public payload: boolean) {}
}

export class ItemsImportError implements Action {
  readonly type = SystemwbsesActionTypes.ItemsImportError;
  constructor(public payload: any) {}
}

export class ClearImportedItems implements Action {
  readonly type = SystemwbsesActionTypes.ClearImportedItems;
}

export type SystemwbsesAction =
  | LoadSystemwbses
  | SystemwbsesLoaded
  | SystemwbsesLoadError
  | CreateWbsType
  | WbsTypeCreateError
  | WbsTypesSelected
  | UpdateWbsType
  | WbsTypeUpdateError
  | SelectWbsTypes
  | ClearSelectedWbsTypes
  | WbsTypeUpdated
  | DeleteWbsType
  | WbsTypeDeleted
  | WbsTypeDeleteError
  | ClearWbsTypeError
  | ClearDeletedWbsType
  | ClearUpdatedWbsType
  | ClearWbsTypeUpdateError
  | ClearSystemwbsesState
  | ImportItems
  | ItemsImported
  | ItemsImportError
  | ClearImportedItems;


export const fromSystemwbsesActions = {
  LoadSystemwbses,
  SystemwbsesLoaded,
  SystemwbsesLoadError,
  CreateWbsType,
  WbsTypeCreateError,
  WbsTypesSelected,
  SelectWbsTypes,
  WbsTypeUpdateError,
  UpdateWbsType,
  ClearSelectedWbsTypes,
  WbsTypeUpdated,
  DeleteWbsType,
  WbsTypeDeleted,
  WbsTypeDeleteError,
  ClearWbsTypeError,
  ClearDeletedWbsType,
  ClearUpdatedWbsType,
  ClearWbsTypeUpdateError,
  ClearSystemwbsesState,
  ImportItems,
  ItemsImported,
  ItemsImportError,
  ClearImportedItems
};
