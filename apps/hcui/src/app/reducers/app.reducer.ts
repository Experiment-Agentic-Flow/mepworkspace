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

  
export function localStorageSyncReducer(reducer: ActionReducer<any>): ActionReducer<any> {
  return localStorageSync(
     {keys: ['auth'],
      rehydrate: true}
    )(reducer);
}

// export const metaReducers: MetaReducer<AppState>[] = [localStorageSyncReducer];


export const metaReducers: Array<MetaReducer<any, any>> = [localStorageSyncReducer];
