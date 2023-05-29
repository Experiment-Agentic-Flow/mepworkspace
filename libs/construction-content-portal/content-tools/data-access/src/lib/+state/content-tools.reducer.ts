import { createReducer, on, Action } from '@ngrx/store';
import * as ContentoolsActions from './content-tools.actions';
import { EditComponentDetailsModel } from '@hcworkspace/construction-content-portal/content-tools/model';
export const CONTENT_TOOLS_FEATURE_KEY = 'contentTools';

export interface ContentToolsState {
  selectedId?: string | number; // which ContentTools record has been selected
  loaded: boolean; // has the ContentTools list been loaded
  error?: string | null; // last known error (if any)
  rowClickEditComponent: EditComponentDetailsModel;
}

export interface ContentToolsPartialState {
  readonly [CONTENT_TOOLS_FEATURE_KEY]: ContentToolsState;
}

export const initialContentToolsState: ContentToolsState = {
  // set initial required properties
  loaded: false,
  rowClickEditComponent: {
    flag: false,
    productName: null
  }
};

const reducer = createReducer(
  initialContentToolsState,
  on(ContentoolsActions.handleRowClickEditComponent, (state, action) => ({ ...state, rowClickEditComponent: action.editComponentDetails })),
);

export function contentToolsReducer(state: ContentToolsState | undefined, action: Action) {
  return reducer(state, action);
}
