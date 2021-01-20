import { ActionReducerMap, ActionReducer, MetaReducer, Action, State } from "@ngrx/store";
import * as fromRouter from '@ngrx/router-store';
import { localStorageSync, rehydrateApplicationState } from "ngrx-store-localstorage";
import { AuthActionTypes } from "@hcworkspace/persist";
import * as LogRocket from 'logrocket';
import createNgrxMiddleware from 'logrocket-ngrx';
// import createMetaReducer from "./logrocket";
// import LogRocket = require("logrocket");
// each reducer equates to a table in a database.  therefore our top level state interface becomes a map of keys to inner state types
// a 'thin' UI (app) should have a thin app state.  modules / libraries should be adding to the app state via features

export interface AppState {
  router: fromRouter.RouterReducerState;
}

export const reducers: ActionReducerMap<AppState> = {
  router: fromRouter.routerReducer,
};


// Ngrx Store Resets after browser refresh, How to make the application preserve the state?
// https://stackoverflow.com/questions/45587050/ngrx-store-resets-after-browser-refresh-how-to-make-the-application-preserve-t
// https://stackoverflow.com/questions/47581804/angular-ngrx-store-localstorage-dont-stored-data-after-reload
// a middleware which should achieve what we are wanting:
// https://github.com/btroncone/ngrx-store-localstorage
// usage npm install ngrx-store-localstorage --save
const STORAGE = '@ngrx/store/storage';

export class Storage implements Action {
  readonly type = STORAGE;
  constructor(readonly payload: string) {}
}
export function localStorageSyncReducer(reducer: ActionReducer<any>): ActionReducer<any> {

  return (state: State<AppState>, action: any) => {
    const keys = [
      'auth',
      'mcaa',
      'applicationSettings',
      'estimates',
      'drawings',
      'takeoff',
      'customer',
      'license',
      'ipAddress',
      'terms',
      'itemManager',
      'workBreakdownStructures'
    ];


    if (action.type === STORAGE && keys.includes(action.payload)) {
      // https://www.npmjs.com/package/ngrx-store-localstorage/v/9.0.0
      // restoreDates is false because we want to prevent dates from being converted to Date objects when rehydrated from localStorage so they are compatible with JSON dates (represented as strings in ISO format)
      const rehydratedState = rehydrateApplicationState([action.payload], localStorage, k => k, false);
      return { ...state, ...rehydratedState };
    }

    return localStorageSync({
      keys,
      rehydrate: true,
      removeOnUndefined: true
    })(reducer)(state, action);
  }
}

export function clearState(reducer) {
  return function (state, action) {
    if (action.type === AuthActionTypes.CLEAR_TOKEN) {
      state = undefined;
    }
    return reducer(state, action);
  }
}

//devnote: this allows logging of our ngrx to LogRocket: https://docs.logrocket.com/docs/ngrx-middleware
const logrocketMiddleware = createNgrxMiddleware(LogRocket);

//const logrocketMiddleware = createMetaReducer(LogRocket);
export const metaReducers: Array<MetaReducer<any, any>> = [localStorageSyncReducer, clearState, logrocketMiddleware];
