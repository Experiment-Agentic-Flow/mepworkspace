import { Action } from '@ngrx/store';
import { Entity } from './picklists.reducer';

export enum PicklistsActionTypes {
  LoadPicklists = '[Picklists] Load Picklists',
  PicklistsLoaded = '[Picklists] Picklists Loaded',
  PicklistsLoadError = '[Picklists] Picklists Load Error'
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
  constructor(public payload: Entity[]) {}
}

export type PicklistsAction = LoadPicklists | PicklistsLoaded | PicklistsLoadError;

export const fromPicklistsActions = {
  LoadPicklists,
  PicklistsLoaded,
  PicklistsLoadError
};
