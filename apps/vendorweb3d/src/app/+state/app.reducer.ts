/* eslint-disable @typescript-eslint/no-explicit-any */
import * as fromRouter from '@ngrx/router-store';
import { Action, ActionReducer, ActionReducerMap, MetaReducer, State } from '@ngrx/store';
import { localStorageSync, rehydrateApplicationState } from 'ngrx-store-localstorage';

import {
  MEP_AUTHENTICATE_FEATURE_KEY,
  MepAuthenticateActionTypes,
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { APPLICATION_SETTINGS_LOCAL_STORAGE_SYNC_KEYS } from '@hcworkspace/shared/application-settings/data-access';
import { CUSTOMER_FEATURE_KEY, LICENSE_FEATURE_KEY } from '@hcworkspace/shared/platform/mep-license/data-access';
import { NAVIGATION_FEATURE_KEY } from '@hcworkspace/shared/application/navigation/data-access';
import { SEARCH_FEATURE_KEY } from '@hcworkspace/vendorweb3d/search/data-access';
import { MANUFACTURERS_FEATURE_KEY } from '@hcworkspace/vendorweb3d/manufacturers/data-access';
import { TERMS_FEATURE_KEY } from '@hcworkspace/shared/platform/terms-of-service/data-access';
import { FEATURE_FLAGS_FEATURE_KEY } from '@hcworkspace/shared/feature-flags/data-access';
import { REQUEST_LICENSE_FEATURE_KEY } from '@hcworkspace/vendorweb3d/request-license/data-access';
import { GUEST_TERMS_FEATURE_KEY } from '@hcworkspace/vendorweb3d/shared/data-access';
import { DOWNLOAD_FILES_FEATURE_KEY } from '@hcworkspace/vendorweb3d/shared/data-access';
import { FITTING_ISSUES_FEATURE_KEY } from 'libs/vendorweb3d/shared/data-access/src/lib/+state/fitting-issues/fitting-issues.reducer';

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
export function localStorageSyncReducer(reducer: ActionReducer<any>): ActionReducer<any> {
  return (state: State<AppState>, action: any) => {
    const keys = [
      MEP_AUTHENTICATE_FEATURE_KEY,
      CUSTOMER_FEATURE_KEY,
      LICENSE_FEATURE_KEY,
      APPLICATION_SETTINGS_LOCAL_STORAGE_SYNC_KEYS,
      TERMS_FEATURE_KEY,
      NAVIGATION_FEATURE_KEY,
      FEATURE_FLAGS_FEATURE_KEY,
      MANUFACTURERS_FEATURE_KEY,
      GUEST_TERMS_FEATURE_KEY,
      REQUEST_LICENSE_FEATURE_KEY,
      {
        [SEARCH_FEATURE_KEY]: ['schedule', 'selectedSchedule', 'toggleTreeView', 'searchBreadcrumbs', 'isBasicTreeStructure', 'productsViewType'],
      },
      {
        [DOWNLOAD_FILES_FEATURE_KEY]: ['downloadsList', 'routePopupDoNotShow', 'applicationVersion'],
      },
    ];

    if (action.type === STORAGE && keys.includes(action.payload)) {
      // https://www.npmjs.com/package/ngrx-store-localstorage/v/9.0.0
      // restoreDates is false because we want to prevent dates from being converted to
      // Date objects when rehydrated from localStorage so they are compatible with JSON dates (represented as strings in ISO format)
      const rehydratedState = rehydrateApplicationState([action.payload], localStorage, (k) => k, false);
      return { ...state, ...rehydratedState };
    }

    // Current issue with ngrx-store-localstorage means that state values are overitten
    // from rehydrated state when reducer updates are actioned.
    // This will happen when a reducer is registered after the intial INIT action i.e
    // a module is lazy loaded / reducer dynamically registered.
    // The below is a workaround specified here in the issue thread which has more details:
    // https://github.com/btroncone/ngrx-store-localstorage/issues/128#issuecomment-647062970
    if (action.type === UPDATE_REDUCERS || action.type === RECOMPUTE) {
      return reducer(state, action);
    }

    return localStorageSync({
      keys,
      rehydrate: true,
      removeOnUndefined: true,
    })(reducer)(state, action);
  };
}

export function clearState(reducer) {
  return function (state, action) {
    if (action.type === MepAuthenticateActionTypes.CLEAR_TOKEN) {
      const { guestTerms } = state || {};
      state = { guestTerms };
    }
    return reducer(state, action);
  };
}

export const metaReducers: Array<MetaReducer<any, any>> = [localStorageSyncReducer, clearState];
