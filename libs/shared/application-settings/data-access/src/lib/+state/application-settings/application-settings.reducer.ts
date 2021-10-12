// import { createReducer, on, Action } from '@ngrx/store';
// import { EntityState, EntityAdapter, createEntityAdapter } from '@ngrx/entity';

// import * as ApplicationSettingsActions from './application-settings.actions';
// import { ApplicationSettings } from '@hcworkspace/shared/application-settings/model';

// export const APPLICATION_SETTINGS_FEATURE_KEY = 'applicationSettings';

// export interface State extends EntityState<ApplicationSettings> {
//   selectedId?: string | number; // which ApplicationSettings record has been selected
//   loaded: boolean; // has the ApplicationSettings list been loaded
//   error?: string | null; // last known error (if any)
// }

// export interface ApplicationSettingsPartialState {
//   readonly [APPLICATION_SETTINGS_FEATURE_KEY]: State;
// }

// export const applicationSettingsAdapter: EntityAdapter<ApplicationSettings> = createEntityAdapter<
//   ApplicationSettings
// >();

// export const initialState: State = applicationSettingsAdapter.getInitialState({
//   // set initial required properties
//   loaded: false,
// });

// const applicationSettingsReducer = createReducer(
//   initialState,
//   on(ApplicationSettingsActions.loadApplicationSettings, (state) => ({ ...state, loaded: false, error: null })),
//   on(ApplicationSettingsActions.loadApplicationSettingsSuccess, (state, { applicationSettings }) =>
//     applicationSettingsAdapter.setAll(applicationSettings, { ...state, loaded: true })
//   ),
//   on(ApplicationSettingsActions.loadApplicationSettingsFailure, (state, { error }) => ({ ...state, error }))
// );

// export function reducer(state: State | undefined, action: Action) {
//   return applicationSettingsReducer(state, action);
// }
