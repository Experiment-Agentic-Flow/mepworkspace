import { Action } from '@ngrx/store';
import { WbsTypeDto } from 'apps/twineui/src/app/dto/wbstype';

export enum SystemwbsesActionTypes {
  LoadSystemwbses = '[Systemwbses] Load Systemwbses',
  SystemwbsesLoaded = '[Systemwbses] Systemwbses Loaded',
  SystemwbsesLoadError = '[Systemwbses] Systemwbses Load Error',

  CreateWbsType = '[Wbses] Create Wbses',
  WbsTypeCreateError = '[Wbses] Wbses Create Error',
  WbsTypeCreated = '[Wbses] Wbses Created',
  SelectWbs = '[Wbs]Select Wbs'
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

export class WbsTypeCreated implements Action {
  readonly type = SystemwbsesActionTypes.WbsTypeCreated;
  constructor(public payload: WbsTypeDto[]) {
    var i = 0;
  }
}

export class SelectWbs implements Action {
  readonly type = SystemwbsesActionTypes.SelectWbs;
  constructor(public payload: string) {}
}

export type SystemwbsesAction =
  | LoadSystemwbses
  | SystemwbsesLoaded
  | SystemwbsesLoadError
  | CreateWbsType
  | WbsTypeCreated
  | WbsTypeCreateError
  | SelectWbs;

export const fromSystemwbsesActions = {
  LoadSystemwbses,
  SystemwbsesLoaded,
  SystemwbsesLoadError,
  CreateWbsType,
  WbsTypeCreateError,
  WbsTypeCreated,
  SelectWbs
};
