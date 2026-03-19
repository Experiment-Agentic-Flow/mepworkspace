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
        // stateHash is intentionally NOT updated here — preserved from last success
        stateHash: state.rowOptions[cableId]?.stateHash ?? null,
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
        // stateHash is updated only on success, when we have fresh options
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

  // Update a single cable row in the bulkCables array after a cell edit
  on(BulkEditActions.updateBulkCableRow, (state, { cableId, changes }) => ({
    ...state,
    bulkCables: state.bulkCables.map((cable) =>
      cable.id === cableId ? { ...cable, ...changes } : cable
    ),
  })),

  // Invalidate cached row options — forces next dropdown open to wait for fresh API data
  on(BulkEditActions.invalidateRowOptions, (state, { cableId }) => ({
    ...state,
    rowOptions: {
      ...state.rowOptions,
      [cableId]: {
        cableId,
        stateHash: null,
        options: null,
        loading: false,
        error: null,
      },
    },
  })),

  // Batch update: replace each cable's state with the server response
  on(BulkEditActions.batchUpdateCablesSuccess, (state, { response }) => {
    const updatedCables = state.bulkCables.map((cable) => {
      const result = response.results.find((r) => r.cableId === cable.id);
      if (result?.currentState) {
        // Server returned the updated DisplayableViewCable — use it
        return result.currentState;
      }
      // No result for this cable — keep as-is
      return cable;
    });

    // Invalidate rowOptions for all cables that were updated,
    // because the server may have coerced dependent fields
    const updatedRowOptions = { ...state.rowOptions };
    for (const result of response.results) {
      if (updatedRowOptions[result.cableId]) {
        updatedRowOptions[result.cableId] = {
          cableId: result.cableId,
          stateHash: null,
          options: null,
          loading: false,
          error: null,
        };
      }
    }

    return {
      ...state,
      bulkCables: updatedCables,
      rowOptions: updatedRowOptions,
    };
  }),
);

export function bulkEditReducer(state: BulkEditState | undefined, action: Action) {
  return reducer(state, action);
}
