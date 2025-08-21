import { ActionReducerMap, ActionReducer, MetaReducer, Action, State } from '@ngrx/store';
import * as fromRouter from '@ngrx/router-store';
import { localStorageSync, rehydrateApplicationState } from 'ngrx-store-localstorage';
import { MEP_AUTHENTICATE_FEATURE_KEY, MepAuthenticateActionTypes } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { CUSTOMER_FEATURE_KEY, LICENSE_FEATURE_KEY } from '@hcworkspace/shared/platform/mep-license/data-access';
import { ESTIMATEITEMS_FEATURE_KEY, ESTIMATES_FEATURE_KEY, EstimatesState } from '@hcworkspace/ecui/shared/estimates/data-access';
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
import { LABEQDBS_FEATURE_KEY } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { COSTLIBRARIES_FEATURE_KEY } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { FEATURE_FLAGS_FEATURE_KEY } from '@hcworkspace/shared/feature-flags/data-access';
import { COMPANY_SETUP_FEATURE_KEY } from '../+state/company-setup/company-setup.reducer';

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
const UPDATE_REDUCERS = '@ngrx/store/update-reducers';
const RECOMPUTE = '@ngrx/store-devtools/recompute';

export class Storage implements Action {
  readonly type = STORAGE;
  constructor(readonly payload: string) {}
}

const commonKeys = [
  MEP_AUTHENTICATE_FEATURE_KEY,
  CUSTOMER_FEATURE_KEY,
  LICENSE_FEATURE_KEY,
  USER_SETTINGS_FEATURE_KEY,
  TERMS_FEATURE_KEY,
  FEATURE_FLAGS_FEATURE_KEY,
  COMPANY_SETUP_FEATURE_KEY,

  // The graphical takeoff detached window functionality will not work 
  // without these keys + DRAWINGS_LOCAL_STORAGE_SYNC_KEYS
  // Note that it is not possible to have both that functionality
  // and multiple graphical takeoff tabs opened, so a choice has to be made
  SCALES_FEATURE_KEY,
  SYMBOL_POINTS_FEATURE_KEY,
  STYLES_FEATURE_KEY,
  LAYERS_FEATURE_KEY,
];

const ESTIMATES_LOCAL_STORAGE_SYNC_KEYS: {
  [ESTIMATES_FEATURE_KEY]: (keyof EstimatesState)[];
} = {
  [ESTIMATES_FEATURE_KEY]: ['estimateList', 'selectedEstimate', 'loaded'], // The list of estimate can be considered "global" across all tabs
};

const featureKeys = [...commonKeys, DRAWINGS_FEATURE_KEY, ESTIMATES_FEATURE_KEY];
const localStorageSyncKeys = [...commonKeys, DRAWINGS_LOCAL_STORAGE_SYNC_KEYS, ESTIMATES_LOCAL_STORAGE_SYNC_KEYS];

export function localStorageSyncReducer(reducer: ActionReducer<any>): ActionReducer<any> {
  return (state: State<AppState>, action: any) => {
    if (action.type === STORAGE && featureKeys.includes(action.payload)) {
      console.log('ECUI localStorageSyncReducer', 'Rehydrating state for feature:', action.payload);
      
      // https://www.npmjs.com/package/ngrx-store-localstorage/v/9.0.0
      // restoreDates is false because we want to prevent dates from being converted to Date objects when rehydrated from localStorage so they are compatible with JSON dates (represented as strings in ISO format)
      const rehydratedState = rehydrateApplicationState([action.payload], localStorage, (k) => k, false);

      const nextState = { ...state };
      Object.keys(rehydratedState).forEach((key) => {
        nextState[key] = { ...state[key], ...rehydratedState[key] };
      });
      return nextState;
    }

    // Current issue with ngrx-store-localstorage means that state values are overitten from rehydrated state when reducer updates are actioned.
    // This will happen when a reducer is registered after the intial INIT action i.e a module is lazy loaded / reducer dynamically registered.
    // The below is a workaround specified here in the issue thread which has more details:
    // https://github.com/btroncone/ngrx-store-localstorage/issues/128#issuecomment-647062970
    if (action.type === UPDATE_REDUCERS || action.type === RECOMPUTE) {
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
    // This was never called with the previous implementation, could explain the logout issues.
    if (action.type === MepAuthenticateActionTypes.CLEAR_TOKEN) {
      featureKeys.forEach((key) => (state[key] = undefined));
    };
    return reducer(state, action);
  }
}

export const metaReducers: Array<MetaReducer<any, any>> = [localStorageSyncReducer, clearState];
