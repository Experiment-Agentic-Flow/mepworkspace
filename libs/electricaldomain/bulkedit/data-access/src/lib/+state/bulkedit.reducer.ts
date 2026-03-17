import { EntityState, EntityAdapter, createEntityAdapter } from '@ngrx/entity';
import { createReducer, on, Action } from '@ngrx/store';

import * as BulkEditActions from './bulkedit.actions';
import { BulkEditEntity, DisplayableViewCable, BulkEditCableRowOptions } from './bulkedit.models';

export const BULKEDIT_FEATURE_KEY = 'bulkEdit';

export interface BulkEditState extends EntityState<BulkEditEntity> {
  selectedId?: string | number; // which BulkEdit record has been selected
  loaded: boolean; // has the BulkEdit list been loaded
  error?: string | null; // last known error (if any)

  bulkCables: DisplayableViewCable[];
  bulkCablesLoaded: boolean;
  bulkCablesError?: string | null;

  // Per-row cached cable options, keyed by cable ID
  rowOptions: { [cableId: string]: BulkEditCableRowOptions };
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
  rowOptions: {},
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
  })),

  // Row options with current state
  on(BulkEditActions.getRowCableOptionsWithCurrentState, (state, { cableId, stateHash }) => ({
    ...state,
    rowOptions: {
      ...state.rowOptions,
      [cableId]: {
        cableId,
        stateHash,
        options: state.rowOptions[cableId]?.options ?? null,
        loading: true,
        error: null,
      },
    },
  })),
  on(BulkEditActions.getRowCableOptionsWithCurrentStateSuccess, (state, { cableId, stateHash, options }) => ({
    ...state,
    rowOptions: {
      ...state.rowOptions,
      [cableId]: {
        cableId,
        stateHash,
        options,
        loading: false,
        error: null,
      },
    },
  })),
  on(BulkEditActions.getRowCableOptionsWithCurrentStateFailure, (state, { cableId, error }) => ({
    ...state,
    rowOptions: {
      ...state.rowOptions,
      [cableId]: {
        ...state.rowOptions[cableId],
        loading: false,
        error,
      },
    },
  })),
);

export function bulkEditReducer(state: BulkEditState | undefined, action: Action) {
  return reducer(state, action);
}
