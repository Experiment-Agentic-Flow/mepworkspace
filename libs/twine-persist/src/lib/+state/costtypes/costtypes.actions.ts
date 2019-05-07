import { Action } from '@ngrx/store';
import { CostType } from './costtypes.reducer';
import { CostTypeDto } from '../../costtypes/models/costtypes';

export enum CosttypesActionTypes {
  LoadCosttypes = '[Costtypes] Load Costtypes',
  CosttypesLoaded = '[Costtypes] Costtypes Loaded',
  CosttypesLoadError = '[Costtypes] Costtypes Load Error',
  CreateCostType = '[Costtypes] Costtypes Create',
  CostTypeCreated = "[Costtypes] Costtypes Created",
  CostTypeEdited = "[Costtypes] Costtypes Edited",
  CostTypeEdit = "[Costtypes] Costtypes Edit"
}

export class LoadCosttypes implements Action {
  readonly type = CosttypesActionTypes.LoadCosttypes;
  constructor() {
    console.log('trigerred');
  }
}

export class CosttypesLoadError implements Action {
  readonly type = CosttypesActionTypes.CosttypesLoadError;
  constructor(public payload: any) { }
}
export class CreateCostType implements Action {
  readonly type = CosttypesActionTypes.CreateCostType;
  constructor(public payload: CostTypeDto) { }
}

export class CostTypeCreated implements Action {
  readonly type = CosttypesActionTypes.CostTypeCreated;
  constructor(public payload: CostTypeDto) { }
}

export class CostTypeEdit implements Action {
  readonly type = CosttypesActionTypes.CostTypeEdit;
  constructor(public payload: { id: string, costtype: CostTypeDto }) { }
}

export class CostTypeEdited implements Action {
  readonly type = CosttypesActionTypes.CostTypeEdited;
  constructor(public payload: any) { }
}

export class CosttypesLoaded implements Action {
  readonly type = CosttypesActionTypes.CosttypesLoaded;
  constructor(public payload: CostTypeDto[]) { }
}

export type CosttypesAction = LoadCosttypes | CosttypesLoaded | CosttypesLoadError | CreateCostType | CostTypeCreated | CostTypeEdit | CostTypeEdited;

export const fromCosttypesActions = {
  LoadCosttypes,
  CosttypesLoaded,
  CosttypesLoadError,
  CreateCostType,
  CostTypeCreated,
  CostTypeEdit,
  CostTypeEdited
};
