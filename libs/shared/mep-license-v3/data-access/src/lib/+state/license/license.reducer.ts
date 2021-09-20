import { createReducer, on, Action } from '@ngrx/store';
import { EntityState, EntityAdapter, createEntityAdapter } from '@ngrx/entity';

import * as LicenseActions from './license.actions';
import { LicenseEntity } from './license.models';

export const LICENSE_FEATURE_KEY = 'license';

export interface State extends EntityState<LicenseEntity> {
  selectedId?: string | number; // which License record has been selected
  loaded: boolean; // has the License list been loaded
  error?: string | null; // last known error (if any)
}

export interface LicensePartialState {
  readonly [LICENSE_FEATURE_KEY]: State;
}

export const licenseAdapter: EntityAdapter<LicenseEntity> = createEntityAdapter<LicenseEntity>();

export const initialState: State = licenseAdapter.getInitialState({
  // set initial required properties
  loaded: false,
});

const licenseReducer = createReducer(
  initialState,
  on(LicenseActions.loadLicense, (state) => ({ ...state, loaded: false, error: null })),
  on(LicenseActions.loadLicenseSuccess, (state, { license }) =>
    licenseAdapter.setAll(license, { ...state, loaded: true })
  ),
  on(LicenseActions.loadLicenseFailure, (state, { error }) => ({ ...state, error }))
);

export function reducer(state: State | undefined, action: Action) {
  return licenseReducer(state, action);
}
