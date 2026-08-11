import { ESTIMATES_FEATURE_KEY } from '@hcworkspace/hcui/estimates/data-access';
import { MCAA_FEATURE_KEY } from '@hcworkspace/hcui/mcaa/data-access';
import { WBS_FEATURE_KEY } from '@hcworkspace/hcui/wbs/data-access';
import {
  MEP_AUTHENTICATE_FEATURE_KEY,
  MepAuthenticateActionTypes,
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import {
  APPLICATION_SETTINGS_FEATURE_KEY,
  APPLICATION_SETTINGS_LOCAL_STORAGE_SYNC_KEYS,
} from '@hcworkspace/shared/application-settings/data-access';
import { LAYERS_FEATURE_KEY } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { STYLES_FEATURE_KEY } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { SCALES_FEATURE_KEY } from '@hcworkspace/shared/estimating/drawing-scales/data-access';
import {
  DRAWINGS_FEATURE_KEY,
  DRAWINGS_LOCAL_STORAGE_SYNC_KEYS,
} from '@hcworkspace/shared/estimating/drawings/data-access';
import { ESTIMATES_LOCAL_STORAGE_SYNC_KEYS } from '@hcworkspace/shared/estimating/estimates/data-access';
import { SYMBOL_POINTS_FEATURE_KEY } from '@hcworkspace/shared/estimating/symbol-points/data-access';
import { FEATURE_FLAGS_FEATURE_KEY } from '@hcworkspace/shared/feature-flags/data-access';
import { CUSTOMER_FEATURE_KEY, LICENSE_FEATURE_KEY } from '@hcworkspace/shared/platform/mep-license/data-access';
import { PROJECTS_FEATURE_KEY } from '@hcworkspace/shared/platform/projects/data-access';
import { TERMS_FEATURE_KEY } from '@hcworkspace/shared/platform/terms-of-service/data-access';
import { USER_SETTINGS_FEATURE_KEY } from '@hcworkspace/shared/platform/user-settings-data-access';
import { ESTIMATETAKEOFF_FEATURE_KEY } from '@hcworkspace/takeoff/estimate/data-access';
import * as fromRouter from '@ngrx/router-store';
import { Action, ActionReducer, ActionReducerMap, MetaReducer, State } from '@ngrx/store';
import LogRocket from 'logrocket';
import createNgrxMiddleware from 'logrocket-ngrx';
import { localStorageSync, rehydrateApplicationState } from 'ngrx-store-localstorage';
import { ORCHESTRATION_FEATURE_KEY } from './orchestration.reducer';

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
  MCAA_FEATURE_KEY,
  CUSTOMER_FEATURE_KEY,
  LICENSE_FEATURE_KEY,
  TERMS_FEATURE_KEY,
  WBS_FEATURE_KEY,
  ORCHESTRATION_FEATURE_KEY,
  ESTIMATETAKEOFF_FEATURE_KEY,
  SCALES_FEATURE_KEY,
  SYMBOL_POINTS_FEATURE_KEY,
  USER_SETTINGS_FEATURE_KEY,
  STYLES_FEATURE_KEY,
  PROJECTS_FEATURE_KEY,
  LAYERS_FEATURE_KEY,
  FEATURE_FLAGS_FEATURE_KEY,
];

const featureKeys = [...commonKeys, ESTIMATES_FEATURE_KEY, DRAWINGS_FEATURE_KEY, APPLICATION_SETTINGS_FEATURE_KEY];
const localStorageSyncKeys = [
  ...commonKeys,
  ESTIMATES_LOCAL_STORAGE_SYNC_KEYS,
  DRAWINGS_LOCAL_STORAGE_SYNC_KEYS,
  APPLICATION_SETTINGS_LOCAL_STORAGE_SYNC_KEYS,
];

export function localStorageSyncReducer(reducer: ActionReducer<any>): ActionReducer<any> {
  // Tracks the state passed into the sync callback for the *current* invocation so
  // `syncCondition` never compares against a stale, construction-time-only closure value.
  let previousState: State<AppState>;

  // Construct the localStorageSync-wrapped reducer exactly once and reuse it for every
  // subsequent action, instead of rebuilding it (and re-reading localStorage) per dispatch.
  const syncedReducer = localStorageSync({
    keys: localStorageSyncKeys,
    rehydrate: true,
    removeOnUndefined: true,
    syncCondition: (nextState) => featureKeys.some((key) => nextState[key] !== previousState?.[key]),
  })(reducer);

  return (state: State<AppState>, action: any) => {
    if (action.type === STORAGE && featureKeys.includes(action.payload)) {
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

    previousState = state;
    return syncedReducer(state, action);
  };
}

export function clearState(reducer) {
  return function (state, action) {
    if (action.type === MepAuthenticateActionTypes.CLEAR_TOKEN) {
      const clearedState = { ...state };
      featureKeys.forEach((key) => (clearedState[key] = undefined));
      return reducer(clearedState, action);
    }
    return reducer(state, action);
  };
}

//devnote: this allows logging of our ngrx to LogRocket: https://docs.logrocket.com/docs/ngrx-middleware
const logrocketMiddleware = createNgrxMiddleware(LogRocket);

//const logrocketMiddleware = createMetaReducer(LogRocket);
export const metaReducers: Array<MetaReducer<any, any>> = [localStorageSyncReducer, clearState, logrocketMiddleware];
