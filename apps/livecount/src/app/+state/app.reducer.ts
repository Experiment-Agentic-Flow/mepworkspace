import { MODELS_FEATURE_KEY } from '@hcworkspace/livecount/models/data-access';
import { ROUTE_PATHS, windowLocationIsLogin } from '@hcworkspace/livecount/utilities/routing';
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
import { ANNOTATIONS_ACTIONS_SOURCE } from '@hcworkspace/shared/estimating/annotations/data-access';
import { SCALES_FEATURE_KEY } from '@hcworkspace/shared/estimating/drawing-scales/data-access';
import {
  DRAWINGS_FEATURE_KEY,
  DRAWINGS_LOCAL_STORAGE_SYNC_KEYS,
} from '@hcworkspace/shared/estimating/drawings/data-access';
import {
  ESTIMATES_FEATURE_KEY,
  ESTIMATES_LOCAL_STORAGE_SYNC_KEYS,
} from '@hcworkspace/shared/estimating/estimates/data-access';
import { SHARED_GRAPHICAL_TAKEOFF_ACTIONS_SOURCE } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { SYMBOL_POINTS_FEATURE_KEY } from '@hcworkspace/shared/estimating/symbol-points/data-access';
import { FEATURE_FLAGS_FEATURE_KEY } from '@hcworkspace/shared/feature-flags/data-access';
import { CUSTOMER_FEATURE_KEY, LICENSE_FEATURE_KEY } from '@hcworkspace/shared/platform/mep-license/data-access';
import { PROJECTS_FEATURE_KEY } from '@hcworkspace/shared/platform/projects/data-access';
import { TERMS_FEATURE_KEY } from '@hcworkspace/shared/platform/terms-of-service/data-access';
import { USER_SETTINGS_FEATURE_KEY } from '@hcworkspace/shared/platform/user-settings-data-access';
import { Action, ActionReducer, MetaReducer, State } from '@ngrx/store';
import * as LogRocket from 'logrocket';
import createNgrxMiddleware from 'logrocket-ngrx';
import { localStorageSync, rehydrateApplicationState } from 'ngrx-store-localstorage';

export interface AppState {}

// Ngrx Store Resets after browser refresh, How to make the application preserve the state?
// https://stackoverflow.com/questions/45587050/ngrx-store-resets-after-browser-refresh-how-to-make-the-application-preserve-t
// https://stackoverflow.com/questions/47581804/angular-ngrx-store-localstorage-dont-stored-data-after-reload
// a middleware which should achieve what we are wanting:
// https://github.com/btroncone/ngrx-store-localstorage
// usage npm install ngrx-store-localstorage --save
const STORAGE = '@ngrx/store/storage';
const RECOMPUTE = '@ngrx/store-devtools/recompute';
const UPDATE_REDUCERS = '@ngrx/store/update-reducers';

export class Storage implements Action {
  readonly type = STORAGE;
  constructor(readonly payload: string) {}
}

// Noting actions that we want to exit early from `localStorageSyncReducer` because older browsers used in Accubid 15
// and Accubid 16.0.2 are slow to run the parse functions used by `localStorageSync` when `rehydrate` is set to `true`.
// see https://jira.trimble.tools/browse/HON-29789?focusedCommentId=9845780
const ignoredActionPrefixes = [ANNOTATIONS_ACTIONS_SOURCE, SHARED_GRAPHICAL_TAKEOFF_ACTIONS_SOURCE].map(
  (source) => `[${source}] `
);

const commonKeys = [
  MEP_AUTHENTICATE_FEATURE_KEY,
  PROJECTS_FEATURE_KEY,
  CUSTOMER_FEATURE_KEY,
  LICENSE_FEATURE_KEY,
  SCALES_FEATURE_KEY,
  SYMBOL_POINTS_FEATURE_KEY,
  USER_SETTINGS_FEATURE_KEY,
  STYLES_FEATURE_KEY,
  LAYERS_FEATURE_KEY,
  TERMS_FEATURE_KEY,
  MODELS_FEATURE_KEY,
  FEATURE_FLAGS_FEATURE_KEY,
];
const featureKeys = [...commonKeys, ESTIMATES_FEATURE_KEY, DRAWINGS_FEATURE_KEY, APPLICATION_SETTINGS_FEATURE_KEY];
const localStorageSyncKeys = [
  ...commonKeys,
  ESTIMATES_LOCAL_STORAGE_SYNC_KEYS,
  DRAWINGS_LOCAL_STORAGE_SYNC_KEYS,
  APPLICATION_SETTINGS_LOCAL_STORAGE_SYNC_KEYS,
];

if (windowLocationIsLogin()) {
  featureKeys.forEach((key) => {
    localStorage.removeItem(key);
  });
}

export function localStorageSyncReducer(reducer: ActionReducer<any>): ActionReducer<any> {
  return (state: State<AppState>, action: any) => {
    if (
      (typeof action.type === 'string' &&
        ignoredActionPrefixes.some((ignoredPrefix) => action.type.startsWith(ignoredPrefix))) ||
      action.type === UPDATE_REDUCERS ||
      action.type === RECOMPUTE
    ) {
      return reducer(state, action);
    }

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

    const isDetachedWindow = window.location.pathname.includes(ROUTE_PATHS.DRAWING_VIEWER);

    return localStorageSync({
      keys: localStorageSyncKeys,
      rehydrate: true,
      removeOnUndefined: true,
      syncCondition: (nextState) => {
        if (isDetachedWindow) {
          // Don't sync state in detached window to avoid conflicts with main window
          // don't write into localStorage from detached window
          return false;
        }
        return featureKeys.some((key) => nextState[key] !== state[key]);
      },
    })(reducer)(state, action);
  };
}

export function clearState(reducer) {
  return function (state, action) {
    if (action.type === MepAuthenticateActionTypes.CLEAR_TOKEN) {
      state = undefined;
    }
    return reducer(state, action);
  };
}

//devnote: this allows logging of our ngrx to LogRocket: https://docs.logrocket.com/docs/ngrx-middleware
const logrocketMiddleware = createNgrxMiddleware(LogRocket);

export const metaReducers: Array<MetaReducer<any, any>> = [localStorageSyncReducer, clearState, logrocketMiddleware];
