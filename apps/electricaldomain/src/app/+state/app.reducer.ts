import { SUPPLY_FEATURE_KEY } from '@hcworkspace/electricaldomain/supply/data-access';
import { ActionReducerMap, ActionReducer, MetaReducer, Action, State } from '@ngrx/store';
import * as fromRouter from '@ngrx/router-store';
import * as LogRocket from 'logrocket';
import createNgrxMiddleware from 'logrocket-ngrx';
import { MEP_AUTHENTICATE_FEATURE_KEY } from '@hcworkspace/shared-platform-mep-authenticate-data-access';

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

const keys = [
  SUPPLY_FEATURE_KEY,
  MEP_AUTHENTICATE_FEATURE_KEY
];

//devnote: this allows logging of our ngrx to LogRocket: https://docs.logrocket.com/docs/ngrx-middleware
const logrocketMiddleware = createNgrxMiddleware(LogRocket);

//const logrocketMiddleware = createMetaReducer(LogRocket);
export const metaReducers: Array<MetaReducer<any, any>> = [logrocketMiddleware];
