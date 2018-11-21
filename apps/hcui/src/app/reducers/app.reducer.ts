import { ActionReducerMap, ActionReducer, MetaReducer } from "@ngrx/store";
import * as fromRouter from '@ngrx/router-store';
import { localStorageSync } from "ngrx-store-localstorage";


// each reducer equates to a table in a database.  therefore our top level state interface becomes a map of keys to inner state types
// a 'thin' UI (app) should have a thin app state.  modules / libraries should be adding to the app state via features

// tslint:disable-next-line:no-empty-interface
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
export function localStorageSyncReducer(reducer: ActionReducer<any>): ActionReducer<any> {
  return localStorageSync(
     {keys: ['auth', 'estimates', 'drawings'],
      rehydrate: true}
    )(reducer);
}

// export const metaReducers: MetaReducer<AppState>[] = [localStorageSyncReducer];
export const metaReducers: Array<MetaReducer<any, any>> = [localStorageSyncReducer];
