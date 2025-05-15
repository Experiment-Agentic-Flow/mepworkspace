import { createReducer, on } from '@ngrx/store';
import { Paginated, RequisitionDetails } from '@hcworkspace/sxmobile/requisitions/model';
import * as requisitionsActions from './requisitions.actions';

export const REQUISITIONS_FEATURE_KEY = 'requisitions';

export interface SxmobileRequisitionsState {
  requisitions: Paginated<RequisitionDetails>;
  selectedRequisitionId: string;
  selectedRequisitionDetails: RequisitionDetails;
  activeTabId: number;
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
  },
  selectedRequisitionId: null,
  selectedRequisitionDetails: null,
  activeTabId: null,
};

const emptyStateCopy = {
  requisitions: {
    items: [],
    itemCount: null,
    totalPages: null,
    totalItems: null,
    pageNumber: null,
    pageSize: null,
  },
  selectedRequisitionId: null,
  selectedRequisitionDetails: null,
  activeTabId: null,
};

export const requisitionsReducer = createReducer(
  initialState,
  on(requisitionsActions.updateRequisitionsState, (state, { restoredState }) => ({
    ...state,
    ...restoredState,
  })),
  on(requisitionsActions.loadRequisitionsSuccess, (state, action) => {
    return {
      ...state,
      requisitions: {
        ...action.requisitions,
        items: [
          ...(state.requisitions.items || []),
          ...(action.requisitions.items || [])
        ]
      },
    };
  }),
  on(requisitionsActions.setSelectedRequisitionId, (state, { requisitionId }) => {
    return {
      ...state,
      selectedRequisitionId: requisitionId,
    };
  }),
  on(requisitionsActions.loadRequisitionByIdSuccess, (state, { requisition }) => {
    return {
      ...state,
      selectedRequisitionDetails: requisition,
    };
  }),
  on(requisitionsActions.resetRequisitionDetails, (state) => {
    return {
      ...state,
      selectedRequisitionDetails: null,
    };
  }),
  on(requisitionsActions.resetRequisitionSummary, (state) => {
    return {
      ...state,
      requisitions: {
        items: [],
        itemCount: null,
        totalPages: null,
        totalItems: null,
        pageNumber: null,
        pageSize: null,
      },
    }
  }),

  on(requisitionsActions.setActiveTabId, (state, { tabId }) => {
    return {
      ...state,
      activeTabId: tabId,
    };
  }),
  on(requisitionsActions.resetState, () => {
    return emptyStateCopy;
  })
);
