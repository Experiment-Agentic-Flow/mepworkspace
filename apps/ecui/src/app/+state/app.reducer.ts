import { ActionReducerMap, ActionReducer, MetaReducer, Action, State } from '@ngrx/store';
import * as fromRouter from '@ngrx/router-store';
import { localStorageSync, rehydrateApplicationState } from 'ngrx-store-localstorage';
import { AppAction, AppActionTypes } from './app.actions';
import { MEP_AUTHENTICATE_FEATURE_KEY } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { CUSTOMER_FEATURE_KEY, LICENSE_FEATURE_KEY } from '@hcworkspace/shared/platform/mep-license/data-access';
import { ESTIMATEITEMS_FEATURE_KEY, ESTIMATES_FEATURE_KEY } from '@hcworkspace/ecui/shared/estimates/data-access';
import {
  DRAWINGS_FEATURE_KEY,
  DRAWINGS_LOCAL_STORAGE_SYNC_KEYS,
} from '@hcworkspace/shared/estimating/drawings/data-access';
import { SCALES_FEATURE_KEY } from '@hcworkspace/shared/estimating/drawing-scales/data-access';
import { LAYERS_FEATURE_KEY } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { STYLES_FEATURE_KEY } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { SYMBOL_POINTS_FEATURE_KEY } from '@hcworkspace/shared/estimating/symbol-points/data-access';
import { USER_SETTINGS_FEATURE_KEY } from '@hcworkspace/shared/platform/user-settings-data-access';
import { TERMS_FEATURE_KEY } from '@hcworkspace/shared/platform/terms-of-service/data-access';
import { UNITS_FEATURE_KEY } from '@hcworkspace/ecui/shared/units/data-access';
import { ANNOTATIONS_FEATURE_KEY } from '@hcworkspace/shared/estimating/annotations/data-access';
import { LABEQDBS_FEATURE_KEY } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { COSTLIBRARIES_FEATURE_KEY } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { FEATURE_FLAGS_FEATURE_KEY } from '@hcworkspace/shared/feature-flags/data-access';
import { COMPANY_SETUP_FEATURE_KEY, companySetupReducer } from '../+state/company-setup/company-setup.reducer';

// each reducer equates to a table in a database.  therefore our top level state interface becomes a map of keys to inner state types
// a 'thin' UI (app) should have a thin app state.  modules / libraries should be adding to the app state via features

export interface AppState {
  router: fromRouter.RouterReducerState;
  isBusy: boolean;
  [COMPANY_SETUP_FEATURE_KEY]: ReturnType<typeof companySetupReducer>;
}

export const reducers: ActionReducerMap<AppState> = {
  router: fromRouter.routerReducer,
  isBusy: busyReducer,
  [COMPANY_SETUP_FEATURE_KEY]: companySetupReducer,
};

export function busyReducer(state: boolean = false, action: AppAction): boolean {
  switch (action.type) {
    case AppActionTypes.Busy:
      return action.isBusy;
  }
  return state;
}

// Ngrx Store Resets after browser refresh, How to make the application preserve the state?
// https://stackoverflow.com/questions/45587050/ngrx-store-resets-after-browser-refresh-how-to-make-the-application-preserve-t
// https://stackoverflow.com/questions/47581804/angular-ngrx-store-localstorage-dont-stored-data-after-reload
// a middleware which should achieve what we are wanting:
// https://github.com/btroncone/ngrx-store-localstorage
// usage npm install ngrx-store-localstorage --save
const STORAGE = '@ngrx/store/storage';
const CLEAR_TOKEN = 'Clear Token';
const RECOMPUTE = '@ngrx/store-devtools/recompute';

export class Storage implements Action {
  readonly type = STORAGE;
  constructor(readonly payload: string) {}
}

export class ClearToken implements Action {
  readonly type = CLEAR_TOKEN;
}

export function localStorageSyncReducer(reducer: ActionReducer<any>): ActionReducer<any> {
  return (state: State<AppState>, action: any) => {
  const commonKeys = [
      MEP_AUTHENTICATE_FEATURE_KEY,
      COSTLIBRARIES_FEATURE_KEY,
      CUSTOMER_FEATURE_KEY,
      LICENSE_FEATURE_KEY,
      ESTIMATES_FEATURE_KEY,
      SCALES_FEATURE_KEY,
      SYMBOL_POINTS_FEATURE_KEY,
      USER_SETTINGS_FEATURE_KEY,
      STYLES_FEATURE_KEY,
      LAYERS_FEATURE_KEY,
      TERMS_FEATURE_KEY,
      ESTIMATEITEMS_FEATURE_KEY,
      UNITS_FEATURE_KEY,
      LABEQDBS_FEATURE_KEY,
      FEATURE_FLAGS_FEATURE_KEY,
      COMPANY_SETUP_FEATURE_KEY,
    ];

    const featureKeys = [...commonKeys, , DRAWINGS_FEATURE_KEY];
    const localStorageSyncKeys = [...commonKeys, DRAWINGS_LOCAL_STORAGE_SYNC_KEYS];

    if (action.type === STORAGE && featureKeys.includes(action.payload)) {
      const rehydratedState = rehydrateApplicationState([action.payload], localStorage, (k) => k, true);
      return { ...state, ...rehydratedState };
    }

    if (action.type === RECOMPUTE) {
      return reducer(state, action);
    }

    return localStorageSync({
      keys: localStorageSyncKeys,
      rehydrate: true,
      removeOnUndefined: true,
      syncCondition: (nextState) => featureKeys.some((key) => nextState[key] !== state[key]),
    })(reducer)(state, action);
  };
}

export function clearState(reducer) {
  return function (state, action) {
    if (action.type === CLEAR_TOKEN) {
      state = undefined;
    }
    return reducer(state, action);
  };
}
export const metaReducers: Array<MetaReducer<any, any>> = [localStorageSyncReducer, clearState];
