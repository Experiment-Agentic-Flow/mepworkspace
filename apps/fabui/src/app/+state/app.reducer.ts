// Root reducer for fabui NgRx store
import { ActionReducerMap, MetaReducer } from '@ngrx/store';
import { Action } from '@ngrx/store';
import { MEP_AUTHENTICATE_FEATURE_KEY } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { localStorageSync } from 'ngrx-store-localstorage';

const SESSION_STORAGE_KEY = 'fabui_session_token';

export interface AppState {}

export class Storage implements Action {
  readonly type = '[App] Storage';
  constructor(public key: string) {}
}

export interface State {}

export const reducers: ActionReducerMap<State> = {};

const localStorageSyncKeys = [MEP_AUTHENTICATE_FEATURE_KEY];

export function localStorageSyncReducer(reducer: any): any {
  const syncReducer = localStorageSync({
    keys: localStorageSyncKeys,
    rehydrate: true,
    removeOnUndefined: true,
  })(reducer);

  return (state: any, action: any) => {
    const nextState = syncReducer(state, action);
    const authState = nextState?.[MEP_AUTHENTICATE_FEATURE_KEY];

    if (authState?.token?.accessToken) {
      return nextState;
    }

    const restoredToken = restoreTokenFromSessionStorage();
    if (!restoredToken) {
      return nextState;
    }

    return {
      ...nextState,
      [MEP_AUTHENTICATE_FEATURE_KEY]: {
        ...authState,
        token: restoredToken,
        authenticated: true,
      },
    };
  };
}

function restoreTokenFromSessionStorage(): any | null {
  try {
    const rawToken = sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (!rawToken) {
      return null;
    }

    const parsedToken = JSON.parse(rawToken);
    if (!parsedToken?.accessToken) {
      return null;
    }

    if (parsedToken.expires && new Date(parsedToken.expires) <= new Date()) {
      sessionStorage.removeItem(SESSION_STORAGE_KEY);
      return null;
    }

    return parsedToken;
  } catch {
    return null;
  }
}

export const metaReducers: MetaReducer<State>[] = [localStorageSyncReducer];
