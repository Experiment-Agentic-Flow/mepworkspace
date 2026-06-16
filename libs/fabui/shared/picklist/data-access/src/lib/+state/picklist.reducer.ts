import { createReducer, on } from '@ngrx/store';
import { PickList } from '@hcworkspace/fabui/shared/picklist/models';
import * as PickListActions from './picklist.actions';

export const PICKLIST_FEATURE_KEY = 'fabPickList';

export interface PickListState {
  picklist: PickList[];
  loading: boolean;
  error: any;
}

export const initialState: PickListState = {
  picklist: [],
  loading: false,
  error: null,
};

export const picklistReducer = createReducer(
  initialState,
  on(PickListActions.getPickList, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(PickListActions.getPickListSuccess, (state, { picklist }) => ({
    ...state,
    picklist,
    loading: false,
    error: null,
  })),
  on(PickListActions.getPickListFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  }))
);
