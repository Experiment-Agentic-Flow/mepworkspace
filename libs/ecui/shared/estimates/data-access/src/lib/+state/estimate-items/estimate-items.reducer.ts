import { EstimateItem } from '@hcworkspace/ecui/shared/estimates/feature';
import { EstimateError } from '../../models/model';
import { EstimateItemsAction, EstimateItemsActionTypes } from './estimate-items.actions';

export const ESTIMATEITEMS_FEATURE_KEY = 'estimateItems';

/**
 * Interface for the 'EstimateItems' data used in
 *  - EstimateItemsState, and the reducer function
 *
 *  Note: replace if already defined in another module
 */

/* tslint:disable:no-empty-interface */

export interface EstimateItemsState {
  item: any;
  error?: EstimateError; // last none error (if any)
  deletedEstimateItemId?: string;
  selectedEstimateItem: EstimateItem
}

export interface EstimateItemsPartialState {
  readonly [ESTIMATEITEMS_FEATURE_KEY]: EstimateItemsState;
}

export const initialEstimateItemsState: EstimateItemsState = {
  item: undefined,
  selectedEstimateItem: undefined
};

export function estimateItemsReducer(state: EstimateItemsState = initialEstimateItemsState, action: EstimateItemsAction): EstimateItemsState {
  switch (action.type) {
    case EstimateItemsActionTypes.EstimateItemsSelected: {
      state = {
        ...state,
        item: action.payload
      };
      break;
    }

    case EstimateItemsActionTypes.SelectEstimateItemsError: {
      state = {
        ...state,
        error: new EstimateError('select', action.payload.error)
      };
      break;
    }

    case EstimateItemsActionTypes.ClearEstimateItemsState: {
      state = {
        ...initialEstimateItemsState
      };
      break;
    }

    case EstimateItemsActionTypes.SelectEstimateItem: {
      let selectedEstimateItem: EstimateItem;
      selectedEstimateItem = Object.assign({}, action.payload) as EstimateItem;
      selectedEstimateItem.takeoffUnit = action.payload.takeoffUnit;
      state = {
        ...state,
        selectedEstimateItem: selectedEstimateItem
      };
      break;
    }

  }
  return state;
}
