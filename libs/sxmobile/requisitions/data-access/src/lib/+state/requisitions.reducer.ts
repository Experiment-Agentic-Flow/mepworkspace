import { createReducer, on } from '@ngrx/store';

import { Paginated, RequisitionDetails } from '@hcworkspace/sxmobile/requisitions/model';
import * as requisitionsActions from './requisitions.actions';

export const REQUISITIONS_FEATURE_KEY = 'requisitions';

export interface SxmobileRequisitionsState {
  requisitions: Paginated<RequisitionDetails>;
}

export interface RequisitionsPartialState {
  readonly [REQUISITIONS_FEATURE_KEY]: SxmobileRequisitionsState;
}

export const initialState: SxmobileRequisitionsState = {
  requisitions: {
    items: [],
    itemCount: null,
    totalPages: null,
    totalItems: null,
    pageNumber: null,
    pageSize: null,
  }
};

export const requisitionsReducer = createReducer(
  initialState,
  on(requisitionsActions.loadRequisitionsSuccess, (state, action) => {
    return {
      ...state,
      requisitions: {
        ...action.requisitions,
        items: action.requisitions.items ?? [],
      },
    };
  })
);
