import { ContentItem, EstimateLineItem } from '@hcworkspace/data-models/estimate-models';
import * as EstimateTakeoffActions from './estimate-takeoff.actions';

export const ESTIMATETAKEOFF_FEATURE_KEY = 'estimateTakeoff';

export interface EstimateTakeoffState {
  activated: boolean; // has the EstimateTakeoff been activated
  isAddTakeoffSliderOpened: boolean;
  selectedEstimateLineItem: EstimateLineItem;
  selectedEstimateLineItemChildren: ContentItem[];
}

export interface EstimateTakeoffPartialState {
  readonly [ESTIMATETAKEOFF_FEATURE_KEY]: EstimateTakeoffState;
}

export const initialState: EstimateTakeoffState = {
  // set initial required properties
  activated: false,
  isAddTakeoffSliderOpened: false,
  selectedEstimateLineItem: undefined,
  selectedEstimateLineItemChildren: undefined
};

export function estimatesTakeoffReducer(
  state: EstimateTakeoffState = initialState,
  action: EstimateTakeoffActions.EstimateTakeoffActionsUnion
): EstimateTakeoffState {
  switch (action.type) {
    case EstimateTakeoffActions.setActivateTakeoff.type: {
      state = {
        ...state,
        activated: action.activated
      };
      break;
    }
    case EstimateTakeoffActions.toggleAddTakeoffItemSlider.type: {
      state = {
        ...state,
        isAddTakeoffSliderOpened: action.opened
      };
      break;
    }
    case EstimateTakeoffActions.setSelectedEstimateLineItem.type: {
      state = {
        ...state,
        selectedEstimateLineItem: action.item,
        selectedEstimateLineItemChildren: action.children
      };
      break;
    }
    case EstimateTakeoffActions.resetSelectedEstimateLineItem.type: {
      state = {
        ...state,
        selectedEstimateLineItem: undefined,
        selectedEstimateLineItemChildren: undefined
      };
      break;
    }
  }

  return state;
}
