// Root reducer for fabui NgRx store
import {
  MepAuthenticateActionTypes,
  MEP_AUTHENTICATE_FEATURE_KEY,
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { Action, ActionReducer, ActionReducerMap, MetaReducer } from '@ngrx/store';
import { localStorageSync, rehydrateApplicationState } from 'ngrx-store-localstorage';

export interface AppState {}

const STORAGE = '@ngrx/store/storage';
const UPDATE_REDUCERS = '@ngrx/store/update-reducers';
const RECOMPUTE = '@ngrx/store-devtools/recompute';

export class Storage implements Action {
  readonly type = STORAGE;
  constructor(readonly payload: string) {}
}

export interface State {}

export const reducers: ActionReducerMap<State> = {};

const featureKeys = [
  MEP_AUTHENTICATE_FEATURE_KEY,
];

export function localStorageSyncReducer(reducer: ActionReducer<any>): ActionReducer<any> {
  return (state: any, action: any) => {
    if (action.type === STORAGE && featureKeys.includes(action.payload)) {
      // restoreDates is false to keep serialized date strings as-is after rehydration
      const rehydratedState = rehydrateApplicationState([action.payload], localStorage, (k) => k, false);

      const nextState = { ...(state ?? {}) };
      Object.keys(rehydratedState).forEach((key) => {
        nextState[key] = { ...(state?.[key] ?? {}), ...rehydratedState[key] };
      });
      return nextState;
    }

    // Workaround for lazy reducer registration overwrite behavior in ngrx-store-localstorage
    if (action.type === UPDATE_REDUCERS || action.type === RECOMPUTE) {
      return reducer(state, action);
    }

    return localStorageSync({
      keys: featureKeys,
      rehydrate: true,
      removeOnUndefined: true,
      syncCondition: (nextState) => featureKeys.some((key) => nextState?.[key] !== state?.[key]),
    })(reducer)(state, action);
  };
}

export function clearState(reducer: ActionReducer<any>): ActionReducer<any> {
  return (state: any, action: any) => {
    if (action.type === MepAuthenticateActionTypes.CLEAR_TOKEN) {
      const nextState = { ...(state ?? {}) };
      featureKeys.forEach((key) => (nextState[key] = undefined));
      return reducer(nextState, action);
    }

    return reducer(state, action);
  };
}

export const metaReducers: MetaReducer<State>[] = [localStorageSyncReducer, clearState];
