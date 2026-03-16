import { EntityState, EntityAdapter, createEntityAdapter } from '@ngrx/entity';
import { createReducer, on, Action } from '@ngrx/store';

import * as BulkEditActions from './bulkedit.actions';
import { BulkEditEntity, DisplayableViewCable } from './bulkedit.models';

export const BULKEDIT_FEATURE_KEY = 'bulkEdit';

export interface BulkEditState extends EntityState<BulkEditEntity> {
  selectedId?: string | number; // which BulkEdit record has been selected
  loaded: boolean; // has the BulkEdit list been loaded
  error?: string | null; // last known error (if any)

  bulkCables: DisplayableViewCable[];
  bulkCablesLoaded: boolean;
  bulkCablesError?: string | null;
}

export interface BulkEditPartialState {
  readonly [BULKEDIT_FEATURE_KEY]: BulkEditState;
}

export const bulkEditAdapter: EntityAdapter<BulkEditEntity> = createEntityAdapter<BulkEditEntity>();

export const initialBulkEditState: BulkEditState = bulkEditAdapter.getInitialState({
  // set initial required properties
  loaded: false,
  bulkCables: [],
  bulkCablesLoaded: false,
});

const reducer = createReducer(
  initialBulkEditState,
  on(BulkEditActions.initBulkEdit, (state) => ({ ...state, loaded: false, error: null })),
  on(BulkEditActions.loadBulkEditSuccess, (state, { bulkEdit }) =>
    bulkEditAdapter.setAll(bulkEdit, { ...state, loaded: true })
  ),
  on(BulkEditActions.loadBulkEditFailure, (state, { error }) => ({ ...state, error })),

    // Bulk cables
  on(BulkEditActions.getBulkCables, (state) => ({
    ...state,
    bulkCablesLoaded: false,
    bulkCablesError: null
  })),
  on(BulkEditActions.getBulkCablesSuccess, (state, { cables }) => ({
    ...state,
    bulkCables: cables,
    bulkCablesLoaded: true
  })),
  on(BulkEditActions.getBulkCablesFailure, (state, { error }) => ({
    ...state,
    bulkCablesLoaded: true,
    bulkCablesError: error
  }))
);

export function bulkEditReducer(state: BulkEditState | undefined, action: Action) {
  return reducer(state, action);
}
