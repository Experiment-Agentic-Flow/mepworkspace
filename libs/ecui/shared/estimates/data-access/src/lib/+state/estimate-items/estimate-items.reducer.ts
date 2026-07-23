import { EstimateItemModel } from '@hcworkspace/ecui/shared/estimates/model';
import { EstimateError } from '../../models/model';
import { EstimateItemsAction, EstimateItemsActionTypes } from './estimate-items.actions';
import { EstimateItemsState } from './estimate-items-state.interface';

export const initialEstimateItemsState: EstimateItemsState = {
  item: undefined,
  selectedEstimateItem: undefined,
};

export function estimateItemsReducer(
  state: EstimateItemsState = initialEstimateItemsState,
  action: EstimateItemsAction
): EstimateItemsState {
  switch (action.type) {
    case EstimateItemsActionTypes.EstimateItemsSelected: {
      state = {
        ...state,
        item: action.payload,
      };
      break;
    }

    case EstimateItemsActionTypes.SelectEstimateItemsError: {
      state = {
        ...state,
        error: new EstimateError('select', action.payload.error),
      };
      break;
    }

    case EstimateItemsActionTypes.ClearEstimateItemsState: {
      state = {
        ...initialEstimateItemsState,
      };
      break;
    }

    case EstimateItemsActionTypes.SelectEstimateItem: {
      let selectedEstimateItem: EstimateItemModel;
      selectedEstimateItem = Object.assign({}, action.payload) as EstimateItemModel;
      state = {
        ...state,
        selectedEstimateItem: selectedEstimateItem,
      };
      break;
    }
  }
  return state;
}
