import { Workshop } from '@hcworkspace/fabui/shared/settings';
import { createReducer, on } from '@ngrx/store';
import * as SettingsActions from './settings.actions';

export const SETTINGS_FEATURE_KEY = 'fabSettings';

export interface SettingsState {
  workshops: Workshop[];
  loading: boolean;
  error: unknown;
}

export const initialState: SettingsState = {
  workshops: [],
  loading: false,
  error: null,
};

export const settingsReducer = createReducer(
  initialState,
  on(SettingsActions.getWorkshops, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(SettingsActions.getWorkshopsSuccess, (state, { workshops }) => ({
    ...state,
    workshops,
    loading: false,
    error: null,
  })),
  on(SettingsActions.getWorkshopsFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  on(SettingsActions.createWorkshop, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(SettingsActions.createWorkshopSuccess, (state, { workshop }) => ({
    ...state,
    workshops: [...state.workshops, workshop],
    loading: false,
    error: null,
  })),
  on(SettingsActions.createWorkshopFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  on(SettingsActions.updateWorkshop, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(SettingsActions.patchWorkshopName, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(SettingsActions.updateWorkshopSuccess, (state, { workshop }) => {
    const index = state.workshops.findIndex((item) => item.id === workshop.id);
    const updatedWorkshops =
      index >= 0
        ? state.workshops.map((item) => (item.id === workshop.id ? workshop : item))
        : [...state.workshops, workshop];

    return {
      ...state,
      workshops: updatedWorkshops,
      loading: false,
      error: null,
    };
  }),
  on(SettingsActions.patchWorkshopNameSuccess, (state, { workshop }) => {
    const index = state.workshops.findIndex((item) => item.id === workshop.id);
    const updatedWorkshops =
      index >= 0
        ? state.workshops.map((item) => (item.id === workshop.id ? workshop : item))
        : [...state.workshops, workshop];

    return {
      ...state,
      workshops: updatedWorkshops,
      loading: false,
      error: null,
    };
  }),
  on(SettingsActions.updateWorkshopFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),
  on(SettingsActions.patchWorkshopNameFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  on(SettingsActions.deleteWorkshop, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(SettingsActions.deleteWorkshopSuccess, (state, { id }) => ({
    ...state,
    workshops: state.workshops.filter((workshop) => workshop.id !== id),
    loading: false,
    error: null,
  })),
  on(SettingsActions.deleteWorkshopFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  }))
);
