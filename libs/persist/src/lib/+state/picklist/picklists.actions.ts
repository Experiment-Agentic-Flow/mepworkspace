import { Action } from '@ngrx/store';
import { SystemSetupViewModel } from './picklists.reducer';

export enum PicklistsActionTypes {
  LoadPicklists = '[Picklists] Load Picklists',
  PicklistsLoaded = '[Picklists] Picklists Loaded',
  PicklistsLoadError = '[Picklists] Picklists Load Error',
  CreateSystem = '[Picklistsl] Create  System',
  CreateSystemCreateError = '[Picklists] System Create Error',
  CreateSystemCreated = '[Picklists] System Created',
  //CreateSystemCreatedError = '[Picklists] System Created Error',
  DeleteSystem = '[Picklists] Delete System',
  DeleteSystemDeleted = '[Picklists] System Deleted',
  DeleteSystemDeleteError = '[Picklists] System Delete Error',
}

export class LoadPicklists implements Action {
  readonly type = PicklistsActionTypes.LoadPicklists;
}

export class PicklistsLoadError implements Action {
  readonly type = PicklistsActionTypes.PicklistsLoadError;
  constructor(public payload: any) {}
}

export class PicklistsLoaded implements Action {
  readonly type = PicklistsActionTypes.PicklistsLoaded;
  constructor(public payload: SystemSetupViewModel[]) {}
}

//Begin Create System
export class CreateSystem implements Action {
  readonly type = PicklistsActionTypes.CreateSystem;
  constructor(public payload: SystemSetupViewModel[]) {}
}

export class CreateSystemCreateError implements Action {
  readonly type = PicklistsActionTypes.CreateSystemCreateError;
  constructor(public payload: any) {}
}


export class CreateSystemCreated implements Action {
  readonly type = PicklistsActionTypes.CreateSystemCreated;
  constructor(public payload: SystemSetupViewModel[] ) {}
}

// export class CreateSystemCreatedError implements Action {
//   readonly type = PicklistsActionTypes.CreateSystemCreatedError;
//   constructor(public payload: any) {}
// }
//End Create System

//Begin Delete System
export class DeleteSystem implements Action {
  readonly type = PicklistsActionTypes.DeleteSystem;
  constructor(public payload: SystemSetupViewModel[]) {}
}
 
export class DeleteSystemDeleted implements Action {
  readonly type = PicklistsActionTypes.DeleteSystemDeleted ; 
  constructor(public payload: SystemSetupViewModel[]) {}
}


export class DeleteSystemDeleteError implements Action {
  readonly type = PicklistsActionTypes.DeleteSystemDeleteError ;
  constructor(public payload: any) {}
}
//End Delete System

export type PicklistsAction = LoadPicklists | PicklistsLoaded | PicklistsLoadError | CreateSystem |
CreateSystemCreateError |
CreateSystemCreated |
//CreateSystemCreatedError |
DeleteSystem  |
DeleteSystemDeleted |
DeleteSystemDeleteError;
  

  
export const fromPicklistsActionsTypes = {
LoadPicklists,
PicklistsLoaded,
PicklistsLoadError,
CreateSystem,
CreateSystemCreateError,
CreateSystemCreated,
//CreateSystemCreatedError,
DeleteSystem,
DeleteSystemDeleted,
DeleteSystemDeleteError
};