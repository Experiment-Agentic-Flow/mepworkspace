import { createReducer, on, Action } from '@ngrx/store';

export const CONTENT_TOOLS_FEATURE_KEY = 'contentTools';

export interface ContentToolsState {
  selectedId?: string | number; // which ContentTools record has been selected
  loaded: boolean; // has the ContentTools list been loaded
  error?: string | null; // last known error (if any)
}

export interface ContentToolsPartialState {
  readonly [CONTENT_TOOLS_FEATURE_KEY]: ContentToolsState;
}

export const initialContentToolsState: ContentToolsState = {
  // set initial required properties
  loaded: false,
};

const reducer = createReducer(
  initialContentToolsState,
);

export function contentToolsReducer(state: ContentToolsState | undefined, action: Action) {
  return reducer(state, action);
}
