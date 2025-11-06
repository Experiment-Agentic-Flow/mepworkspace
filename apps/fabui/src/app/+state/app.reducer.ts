// Root reducer for fabui NgRx store
import { ActionReducerMap, MetaReducer } from '@ngrx/store';
import { Action } from '@ngrx/store';

export interface AppState {}

export class Storage implements Action {
  readonly type = '[App] Storage';
  constructor(public key: string) {}
}

export interface State {}

export const reducers: ActionReducerMap<State> = {};

export const metaReducers: MetaReducer<State>[] = [];
