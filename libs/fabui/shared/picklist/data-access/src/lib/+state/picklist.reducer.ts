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
  on(PickListActions.getPickListSuccess, (state, { picklist }) => {
    const merged = new Map(state.picklist.filter((p) => !!p.name).map((p) => [p.name!, p]));
    picklist.forEach((p) => {
      if (p.name) merged.set(p.name, p);
    });
    return {
      ...state,
      picklist: Array.from(merged.values()),
      loading: false,
      error: null,
    };
  }),
  on(PickListActions.getPickListFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  }))
);
