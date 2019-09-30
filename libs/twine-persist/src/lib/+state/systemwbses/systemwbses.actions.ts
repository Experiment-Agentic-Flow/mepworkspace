import { Action } from '@ngrx/store';
import { WbsTypeDto } from 'apps/twineui/src/app/dto/wbstype';
import { JsonPatch } from '../../CrudService';

export enum SystemwbsesActionTypes {
  LoadSystemwbses = '[Systemwbses] Load Systemwbses',
  SystemwbsesLoaded = '[Systemwbses] Systemwbses Loaded',
  SystemwbsesLoadError = '[Systemwbses] Systemwbses Load Error',

  CreateWbsType = '[Wbses] Create Wbses',
  WbsTypeCreateError = '[Wbses] Wbses Create Error',
  WbsTypesSelected = '[Wbs]WbsTypes Selected',
  SelectWbsTypes ='[Wbs]Select WbsTypes',
  ClearSelectedWbsTypes = '[Wbs] Clear Selected WbsTypes',

  UpdateWbsType = '[Wbs] Update WbsType',
  WbsTypeUpdated = '[Wbs] Wbstype Updated',
  WbsTypeUpdateError = '[Wbs] WbsType Update Error'
}

export class LoadSystemwbses implements Action {
  readonly type = SystemwbsesActionTypes.LoadSystemwbses;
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
  constructor(public payload: any[]) {

  }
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
  constructor() {}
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
  |WbsTypeUpdated;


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
  WbsTypeUpdated
};
