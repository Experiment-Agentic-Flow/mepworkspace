// Root reducer for fabui NgRx store
import { Action, ActionReducer, ActionReducerMap, MetaReducer } from '@ngrx/store';
import { MEP_AUTHENTICATE_FEATURE_KEY } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { localStorageSync } from 'ngrx-store-localstorage';

export interface AppState {}

export class Storage implements Action {
  readonly type = '[App] Storage';
  constructor(public key: string) {}
}

export interface State {}

export const reducers: ActionReducerMap<State> = {};

const localStorageSyncKeys = [MEP_AUTHENTICATE_FEATURE_KEY];

export function localStorageSyncReducer(reducer: ActionReducer<any>): ActionReducer<any> {
  return localStorageSync({
    keys: localStorageSyncKeys,
    rehydrate: true,
    removeOnUndefined: true,
  })(reducer);
}

export const metaReducers: MetaReducer<State>[] = [localStorageSyncReducer];
